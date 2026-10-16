<!-- PHASE-PLAN sections=7 tasks=28 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Image authority and durable domain state (Sections 1–2 · heavy · 8 tasks)
  · Section 1: Image intent and presentation contracts (4 tasks, heavy)
  · Section 2: Durable production image activation (4 tasks, heavy)

Phase 2 — Production routes and operator workflow (Sections 3–4 · heavy · 9 tasks)
  · Section 3: Production startup and typed image routes (4 tasks, medium)
  · Section 4: Storyboard image workflow (5 tasks, heavy)

Phase 3 — Frozen package and producer consumption (Section 5 · heavy · 4 tasks)
  · Section 5: Package and producer consumption (4 tasks, heavy)

Phase 4 — Visible lifecycle proof and closure (Sections 6–7 · heavy · 7 tasks)
  · Section 6: Full lifecycle and visible render proof (4 tasks, heavy)
  · Section 7: Documentation and integration closure (3 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; the UI consumes guarded durable domain operations. Handoff captures locking, rollback/recovery and semantic hashing before HTTP/React work.
- Phase 2 → Phase 3: Moderate cohesion; attachment is persisted, while package composition is a separate consumer with its own version/approval contracts.
- Phase 3 → Phase 4: Weak cohesion; real browser/final-video and restart proof exercises the complete lifecycle and needs a separate evidence/closure pass.

Why not an even split:
- Transactional recovery, UI authority reconciliation and package identity each require coherent reasoning; splitting by task count would break those boundaries. Four phases keep those implementation families and the substantial final proof independently reviewable.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Proposal audit: `integration-audits.md`. Verification distinguishes executed boundary proof from planned runtime proof.

#### ICL-1: Production scene image intake must activate durable verified state

Status: In progress
Project row: PIL-32
Source: Issue handoff, accepted session decisions, design and integration-audits.md
Needed by: `add-scene-image-intake`
Required closure:
- Construct production candidate store, bounded decoder, current-authority repository and shared lock; coordinate media, registry, ledger and workspace registrations.
- Verify source/destination containment, activation-time guards, rollback, shared-byte preservation, interrupted-transaction restart recovery and default-startup actual byte uploads.
Verification:
- User-selected Section 1 mid-phase handoff: `MID-PHASE-HANDOFF:1` inline after task 1.4 in `openspec/changes/add-scene-image-intake/tasks.md`; 4/28 tasks, Phase 1 incomplete (4/8), next task 2.1. Handoff rerun `npm test -- tests/27_scene-image-intake` → 57 passed; strict validation/diff passed. No Section 2 work or runtime closure claimed.
- Task 1.3 image contract/policy boundary: presentation suite 13 passed; relevant image/materialization/registry selection 143 passed before the final legacy-default case; build/diff passed. Generic intake stays compatible. Full decoding, persisted optimistic guards/transactions and runtime startup remain tasks 2.1–3.4; no production image capability claimed.
- Planned, not executed: Tasks 2.1–3.4 and 6.1/6.3; planned tests/27_scene-image-intake production intake, transaction fault-injection, HTTP and restart cases.

#### ICL-2: Storyboard image controls must preserve reviewed editorial authority

Status: In progress
Project row: PIL-33
Source: Issue handoff, accepted session decisions, design and integration-audits.md
Needed by: `add-scene-image-intake`
Required closure:
- Expose supplied-image intent, guarded guided edit/reapproval, explicit reviewed ledger reconciliation, fit/preview/Attach/Replace and current per-scene state through default API/client/UI.
- Retain accepted Open Design provenance and reviewed new interactions before React translation; refresh dashboard/request recovery without bypassing approval or timeline gates.
Verification:
- User-selected Section 1 mid-phase handoff: `MID-PHASE-HANDOFF:1` inline after task 1.4 in `openspec/changes/add-scene-image-intake/tasks.md`; 4/28 tasks, Phase 1 incomplete (4/8), next task 2.1. Handoff rerun `npm test -- tests/27_scene-image-intake` → 57 passed; strict validation/diff passed. No Section 2 work or runtime closure claimed.
- Task 1.4 boundary proof: `npm test -- tests/27_scene-image-intake` → 4 files / 57 passed (24 reconciliation, 15 presentation, 10 intent, 8 baseline). Broader artifact/approval/registry/materialization/package-preparation selection outside sandbox → 62 files / 340 passed, 2 opt-in skipped (before the last positive graphic carry-forward case); final focused rerun covers that addition. Build, strict OpenSpec validation and diff check passed. Review/reconcile uses full historical semantics, explicit selected assignments, fresh file/declaration checks, storyboard/registry/ledger guards and real versioned filesystem persistence; stale attachment/mutation/preparation preserves old coverage. Tasks 2.2–2.4 own real history/current-authority reads, shared locking, transactional registrations and restart proof; tasks 3/4 own HTTP/UI reachability. No runtime closure claimed.
- Task 1.2 boundary proof (user chose existing shared-version approval rules): `npm test -- tests/27_scene-image-intake tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/14_structured-visual-asset-materialization/artifact-visual-requirement-schema.test.ts tests/14_structured-visual-asset-materialization/artifact-visual-requirement-service.test.ts` → 24 files / 95 tests passed; `npm run build`, strict OpenSpec validation and diff check passed. Schema-3 image intent roundtrip, blank/obsolete/missing-guard/changed-ID rejection, coherent brief/description, shared-version stale approvals, no-op and intervening-edit preservation are verified. Tasks 3/4 own runtime/API/UI wiring.
- Task 1.2 partial public proof: `npm test -- tests/27_scene-image-intake/supplied-image-intent.test.ts` → 8 passed / 1 failed. Historical RED: shared bundle-version approval semantics stale Script after a Storyboard-only edit; user subsequently chose to preserve these rules (see executed GREEN evidence above). No closure claimed.
- Planned, not executed: Tasks 1.1–1.4, 3.3–4.5 and 6.4; planned tests/27_scene-image-intake artifact/approval/reconciliation/frontend/browser workflow cases and retained Open Design review evidence.

#### ICL-3: Uploaded scene images must reach frozen package composition and final render

Status: Open
Project row: PIL-34
Source: Issue handoff, accepted session decisions, design and integration-audits.md
Needed by: `add-scene-image-intake`
Required closure:
- Carry exact scene image identities and per-use framing through preparation, request, producer/finalizer and package validation; retain external authoring and immutable lifecycle gates.
- Prove byte-identical frozen members and recognizable assigned images in canonical-time browser snapshots and final rendered-video frames, including fit/orientation and mixed graphics.
Verification:
- Planned, not executed: Tasks 5.1–6.4; planned tests/27_scene-image-intake package lifecycle and real-image render smoke plus existing selected-handoff/producer/renderer regressions.

#### ICL-4: Image runtime dependencies and limits need actionable setup and failure handling

Status: Open
Project row: PIL-35
Source: Issue handoff, accepted session decisions, design and integration-audits.md
Needed by: `add-scene-image-intake`
Required closure:
- Declare pinned direct parser/decoder dependencies where used; validate configured byte/pixel/dimension/frame limits and inspect local decoding/storage capability without provider credentials.
- Document install/rebuild, root permissions, lock/transaction recovery, preview serving, existing render tools and design-handoff access; verify missing/invalid prerequisites produce typed recovery.
Verification:
- Planned, not executed: Tasks 2.1, 3.1–3.4, 4.2 and 7.1–7.2; planned tests/27_scene-image-intake missing-decoder/config/storage cases, README/setup review and existing tool capability regressions.

#### ICL-5: Video intake and narration-exclusive clip audio remain future scope

Status: Open
Project row: PIL-36
Source: Issue handoff, accepted session decisions, design and integration-audits.md
Needed by: `When implementing operator video intake after the image-first delivery`
Required closure:
- In this change verify image-only selection, explicit video rejection and documentation; do not advertise working clip playback or audio controls.
- Retain the user decision for the future owner: mute permits footage under narration; unmuted footage occupies a separate canonical interval with narration resuming afterward. Future implementation must own timeline/caption offsets, audio sequencing, probing, segment and renderer contracts.
- Convert to Deferred only after the image-only graceful behavior is verified and this concrete future trigger remains named.
Verification:
- Planned, not executed: Tasks 4.5, 6.3 and 7.1; planned image-route video rejection/UI scope tests and future-behavior documentation review. No video runtime proof claimed.

#### ICL-6: Actual source screenshot byte upload remains separate from scene images

Status: Open
Project row: PIL-37
Source: Issue handoff, accepted session decisions, design and integration-audits.md
Needed by: `When implementing real source-evidence screenshot byte upload`
Required closure:
- Label the current source screenshot action as metadata-only and explicitly distinguish it from scene image attachment; do not claim selected screenshot bytes are saved.
- Leave real source-evidence file intake to its named trigger, preserve existing source recovery behavior, and convert to Deferred only after truthful interim labeling is verified.
Verification:
- Planned, not executed: Tasks 4.5 and 7.1; planned source-control labeling/frontend regression and unchanged source recovery route tests. No actual source byte upload proof claimed.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Image intent and presentation contracts

- [x] 1.1 Add real static PNG/JPEG/WebP, oriented, animated and corrupt fixtures plus public-store byte-preservation and pinned legacy-hash baselines in `tests/27_scene-image-intake/`. Add supplied-image/obsolete-edit RED cases in 1.2, presentation/constraint RED cases in 1.3, and production full-decode/limit RED cases in 2.1 immediately before their implementation (user-approved sequencing).
- [x] 1.2 Extend storyboard requirement contracts/validation/serialization and guarded structured editing with supplied-image; preserve schema-3 existing content, IDs/linkage, no-op behavior, stage-specific content-change reporting and existing bundle-version approval freshness. Save visual brief/description coherently through the artifact service.
- [x] 1.3 Extend registered image fulfillment and canonical hashing with per-scene contain/cover presentation; preserve absent-field legacy hashes and existing generic media contracts. Enforce operator image-flow kind/source/approved-asset constraints.
- [x] 1.4 Add explicit reviewed reconciliation against current approval and historical storyboard semantics, guarded carry-forward, unresolved reset recovery, complete coverage/version history and stale-preparation preservation tests.

<!-- MID-PHASE-HANDOFF:1 -->
### ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 1 completed · recommendation: handoff before heavy runtime/transaction work · user chose: handoff
**Boundary assessment:** Current context spans editorial/approval/asset/materialization interfaces, persistence guards, two user decisions and regression evidence. Section 2 has four heavy tasks covering native decoding, actual repository authority, cross-process locking, recoverable multi-document activation and restart/concurrency/containment proof. A fresh session reduces context-quality risk. Recoverability is strong: contracts, decisions, test fixtures, commands and ledger owners are durable below and in the execution notes; no unresolved product decision remains from Section 1.
**Progress:** 4/28 · Phase 1: 4/8
**Completed section:** 1. Image intent and presentation contracts
**Next section:** 2. Durable production image activation
**Last completed task:** 1.4 Add explicit reviewed reconciliation against current approval and historical storyboard semantics, guarded carry-forward, unresolved reset recovery, complete coverage/version history and stale-preparation preservation tests.
**Next task:** 2.1 Implement bounded static-image decoder and intake policy adapters; declare pinned direct decoder/parser dependencies where used, default limits and typed missing-capability recovery. Verify actual full decoding, orientation, animation rejection and format/size/pixel/dimension limits with corrupt fixtures.
**Test directory:** tests/27_scene-image-intake/

**Focused verification:**
- Handoff rerun: `npm test -- tests/27_scene-image-intake` → 4 files / 57 passed (8 fixture/legacy, 10 intent, 15 presentation/stale attachment, 24 reconciliation).
- Handoff rerun: `openspec validate add-scene-image-intake --strict` and `git diff --check` → passed.
- Latest implementation build: `npm run build` → passed. Only Markdown handoff/ledger edits follow it; retain this build command for the Phase 1 gate.
- Broader Section 1 evidence: `npm test -- tests/27_scene-image-intake tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization tests/23_repair-render-package-input-preparation` outside sandbox → 62 files / 340 passed / 2 opt-in creative-smoke tests skipped. This preceded the last positive unchanged-graphic carry-forward case; the final 57-test focused suite verifies that addition and the strengthened fixture-color assertion. No production behavior changed afterward.
- Sandbox caveat: the broad command inside sandbox had 17 empty subprocess-JSON failures; the identical outside-sandbox command passed every producer/finalizer/import assertion. Use escalation for the documented subprocess-output restriction rather than changing producer code or weakening tests. No full-suite or Phase 1 completion gate has run.

**RED/GREEN evidence since previous handoff:**
- 1.1: fixture infrastructure, not runtime-facing. User approved placing each behavior RED case with its implementing task instead of leaving task 1.1 red. Complete PNG/JPEG/WebP, EXIF orientation 6 JPEG, two-frame WebP and truncated fixtures are retained. Static decode, corrupt rejection, byte preservation and pinned pre-change hashes pass; fixture decoding alone does not prove application intake capability.
- 1.2: initial public intent suite had 4 failures / 5 passes (unsupported kind, blank brief validation and service rejection). The approval test exposed shared bundle-version staleness. User explicitly selected option 1: preserve existing approval rules and amend design/specs/tasks/UI guidance, rather than introduce per-stage versions. GREEN: 10 intent tests; linked 95-test artifact/approval selection passed. Brief/description save coherently, stable IDs/linkage survive, obsolete/missing-guard/invalid edits preserve state, dependency-time newer edits win, exact guarded no-ops preserve versions/registrations.
- 1.3: initial presentation RED had 11 failures / 1 pass (unchecked framing and missing image operation); additional RED exposed omitted presentation bypass. GREEN initially 13 presentation tests, now 15 with task 1.4 stale-attachment cases. Explicit fit hashes differ; absent legacy fields retain their hashes. Shared bytes support distinct per-scene fit, fit-only mutations preserve the registry, and intent/source/exact-approved-asset constraints reject invalid attachment. Generic media interface remains compatible.
- 1.4: initial reconciliation factory RED covered 16 missing-operation cases; corrected one test inspector import. Later RED exposed silent stale assignment rebinding in both candidate flows and ordinary fulfillment mutation. GREEN: 24 reconciliation tests plus stale-attachment cases. Real filesystem persistence proves complete coverage, retained v1/v2 history, reviewed selection, missing/wrong-history reset, semantics and file/declaration revalidation, stale authority/registry/ledger/bytes rejection and observed persistence-hash guards. These are domain boundaries, not default-startup/HTTP/transaction closure.

**Changed public surfaces and carried decisions:**
- `src/artifacts/index.ts`, `src/artifacts/artifact-set.ts`, `src/index.ts`: additive schema-3 `SuppliedImageVisualRequirement` (`kind: "supplied-image"`, stable requirementId, nonempty brief); no bulk migration; issue `artifact-edit-conflict` is exported.
- `src/artifacts/research-script-storyboard-artifact-service.ts`: `EditArtifactInput.expectedVersion?: {version, hash}` is mandatory for structured supplied-image edits; checked against loaded meaningful content and again before import persistence. The edit preserves requirement ID and saves visualDescription from the brief. Guarded no-ops retain versions/registrations. Approval comparison logic is unchanged: Storyboard-only content reports only Storyboard in approvalChanges but shared bundle-version advancement stales prior Research/Script approvals too. Later UI must disclose actual effects and guide required reapproval/recovery.
- `src/visual-materialization/index.ts`, `visual-materialization.ts`: registered-asset fulfillment optionally stores `presentation: {fit: "contain" | "cover"}`. Exact presentation shape is validated and participates in meaningful hashing. Absent presentation means contain but must never be inserted on reads. New issue `image-requirement-mismatch`.
- `src/visual-materialization/visual-media-candidate-intake-service.ts`, `image-fulfillment-policy.ts`: the factory returns `SceneImageCandidateIntakeService` extending the unchanged generic interface with `resolveImageCandidate(ResolveSceneImageCandidateInput)`. Presentation is required; invalid/omitted framing cannot fall back to generic intake. Source-capture requires matching declared source identity; approved-asset requires exact registered identity, bytes and meaningful metadata; image attachment rejects graphic/typography/footage intent and clip categories. Both candidate flows reject stale storyboard/approval binding before staging. Actual bounded full decoding is still task 2.1, not this policy boundary.
- `src/visual-materialization/materialization-input-reader.ts`: optional `definition?: VisualRequirement` carries complete editorial semantics alongside sceneId/requirementId/kind. Image source/approved-asset policy and reconciliation require this evidence. Production readers do not yet populate it; tasks 2.2/3.1 must do so from verified artifacts.
- `src/visual-materialization/visual-reconciliation-service.ts`: exported `createVisualReconciliationService` with injected current inputReader, persistence, now and exact historical reader. `review({projectId})` is nonmutating; `reconcile({projectId,expected,mode,reviewed})` changes authority only explicitly. Expected fields: storyboard identity, materializationHash, registryHash. Modes: `carry-forward | reset`; reviewed is exact scene/requirement pairs. Review status: `review | blocked`; reasons: `unchanged-verified | requirement-changed | history-unavailable | fulfillment-unverified | unresolved`. Only selected, semantically unchanged and freshly verified entries carry; changed/new/unselected entries become unresolved and removed entries leave active coverage. Reset requires an empty reviewed set. Old versions and bytes remain.
- `src/visual-materialization/materialization-persistence.ts`: optional `save(...expectedHash)` rejects a hash already stale when active state is read. This is not cross-process atomic compare-and-swap. Task 2.3 must hold the shared project lock across authority reads and asynchronous writes, with journal/rollback/recovery and coordinated workspace registrations.
- `src/visual-materialization/visual-materialization-service.ts`: ordinary fulfillment mutation now blocks stale storyboard authority instead of rebinding unrelated historical entries. Read and prepare remain nonmutating for stale coverage. Reconciliation is the explicit recovery path.

**Required artifacts and evidence:**
- Read this handoff first, then the phase plan, local ledger and execution notes in this `tasks.md`; the historical issue-pause notes were resolved by the user's option 1 decision and are not a pending approval.
- `proposal.md`, `design.md` decisions 1–5/risks, `specs/visual-asset-materialization/spec.md` and `integration-audits.md`: exact next-section policy, scope, authority and dependency obligations. Load complete relevant capability specs before implementation; expand to all contextFiles if ambiguous.
- `tests/27_scene-image-intake/` (including fixtures/README.md) and public source files above: rerun focused checks and cross-check handoff claims before editing. No interface reapproval is needed unless a material contract changes or an uncovered major seam appears.
- `src/visual-materialization/media-candidate-store.ts`, `production-visual-runtime.ts`, `materialization-persistence.ts`, existing asset/workspace services and producer lock integration: Section 2 integration foundations. Do not infer real decoding, safe destination containment, a transactional repository or shared image locking from passing boundary tests.
- Project ledger active/index: `planning/integration-ledger.md`; archive: `planning/integration-ledger-closed.md`. Resolve only relevant archived records through the index; do not load the archive wholesale.

**Integration ledger state:** Project index: 29 Closed / 1 Deferred / 3 In progress / 4 Open. Local: 2 In progress / 4 Open. ICL-1/PIL-32 and ICL-2/PIL-33 remain In progress, owned by this change; Sections 2–4 and task 6.4 retain their production obligations. ICL-3/PIL-34 (package/final-render proof) and ICL-4/PIL-35 (decoder/config/setup) remain Open. ICL-5/PIL-36 (future operator video intake) and ICL-6/PIL-37 (actual source screenshot byte upload) remain Open until truthful image-only/metadata-only behavior is verified, then may be Deferred to their concrete named triggers. PIL-31 is unrelated caption audit work; leave unchanged. PIL-6 is the existing Deferred general-agent-handoff obligation with its named future owner; this change does not close it. No Closed/Deferred transition occurred and no formal blocking change is declared.
**Unresolved obligations:**
- Task 2.1: declare pinned direct runtime decoder/parser dependencies where used (sharp 0.34.5 currently exists only transitively and is used for fixture checks); verify native capability, full decode, supported static PNG/JPEG/WebP, orientation, animation/APNG/video/SVG rejection and validated startup-option limits: 20 MiB encoded, 40 MP decoded, 16384 px/dimension, one frame/page. No signature-only success fallback.
- Tasks 2.2–2.4: real approved/current/historical reads, absent-registry/ledger initialization without package request, activation-time expected identities, shared project locking, recoverable file/registry/versioned-ledger/workspace transaction, containment/cleanup, concurrent producer/registry behavior and real persisted restart proof. Preserve shared/historical bytes and prior packages.
- Phase 2: default startup, typed routes, preview/state, UI/client wiring and accepted Open Design provenance; Phase 3: exact frozen image uses and package/producer consumption; Phase 4: actual browser/final-video proof and closure. None is satisfied by the current boundary tests.

**Resume:** Clear context → `/opsx:apply add-scene-image-intake`
<!-- END-MID-PHASE-HANDOFF:1 -->


## 2. Durable production image activation

- [ ] 2.1 Implement bounded static-image decoder and intake policy adapters; declare pinned direct decoder/parser dependencies where used, default limits and typed missing-capability recovery. Verify actual full decoding, orientation, animation rejection and format/size/pixel/dimension limits with corrupt fixtures.
- [ ] 2.2 Implement the real intake repository with current storyboard/approval/registry/ledger/workspace reads and activation-time expected-identity guards; ensure first-image registry/ledger initialization does not require a pre-existing package request and never resets existing valid state.
- [ ] 2.3 Implement coordinated file/registry/versioned-ledger/workspace activation and shared project locking with recoverable transaction evidence, startup recovery and fault-injection tests at promotion, document write and registration boundaries; verify aborted/new/shared byte cleanup and conflicts with producer/registry mutations.
- [ ] 2.4 Verify idempotency, shared-image reuse, fit-only mutation, historical replacement preservation, source/destination symlink rejection and multi-scene reconciliation/attachment against real persisted services after restart.

## 3. Production startup and typed image routes

- [ ] 3.1 Construct and inject real candidate store, decoder, repository, reconciliation and state dependencies in production visual runtime/default startup; expose unavailable dependencies and storage/lock recovery without breaking sibling reads.
- [ ] 3.2 Implement bounded multipart streaming to contained temporary intake, metadata validation, single-file enforcement and abort/oversize/error cleanup; delegate attachment/framing/reconciliation through guarded domain operations with typed outcomes and no caller path/hash authority.
- [ ] 3.3 Implement project/asset-ID preview and scene visual-state reads from verified registered bytes with containment, correct MIME/nosniff, orientation and missing/tampered recovery; reject arbitrary paths and cross-project assets.
- [ ] 3.4 Add default-startup HTTP integration tests exercising actual uploaded bytes, missing/invalid configuration, stale authority during upload, concurrent requests, size limits, previews and reloaded stored identities; do not substitute an injected in-memory repository for production-wiring proof.

## 4. Storyboard image workflow

- [ ] 4.1 Extend shell DTO/client/state validation for binary multipart upload, image presentation, per-scene readiness/warnings, expected identities and reconciliation; preserve partial-resource state and handle obsolete project/scene responses.
- [ ] 4.2 Retrieve the accepted Open Design handoff, author/review the new image interactions against that source of truth (including narrow width and blocked states), retain critique/browser-preview evidence, then build guided Change visual to image on Storyboard using its existing design tokens: edit/review brief, explicit save, current storyboard approval, then image picker. Show actual downstream effects and cancel/failure boundaries without autoapproval or hidden durable drafts.
- [ ] 4.3 Build accessible file selection/local preview, orientation-consistent Fit/Fill, rights/attribution entry and explicit Attach/Replace/presentation controls; display server-persisted assignment state and typed recovery after refresh/reload.
- [ ] 4.4 Surface Review visual assignments with guarded carry-forward/reset; refresh dashboard/package state after mutations, link Render media blockers to the owning scene and explain fresh request/external authoring/import/approval without launching it.
- [ ] 4.5 Verify workflow at desktop/narrow widths, keyboard/labels, cancellation, stale selection and busy ownership; label Sources screenshot action as metadata-only and distinguish source evidence from final visuals. Explicitly reject video and expose no audio controls.

## 5. Package and producer consumption

- [ ] 5.1 Add sceneImageUses manifest contracts, canonicalization and validation against exact current ledger/registry identities and fit with exhaustive scene coverage/frozen member references; test legacy non-image packages and regeneration guidance for legacy image packages.
- [ ] 5.2 Carry image identities/presentation into package preparation, handoff and upstream readers without changing canonical timing, existing task pinning or scoped graphics-recording authority; test obsolete requests and preservation of existing tasks/packages.
- [ ] 5.3 Update producer/finalizer contracts, repository skill references and authoring fixtures to consume exact supplied images with orientation-aware contain/cover while preserving original bytes, narration/captions and complete inventory. Keep image intake application-owned.
- [ ] 5.4 Verify selected-task finalization/import/readiness/approval and stale replacement/fit recovery through real package services; reject omitted, divergent or forged image-use declarations without replacing the previous valid package.

## 6. Full lifecycle and visible render proof

- [ ] 6.1 Add a temporary-project lifecycle test using normal HTTP upload for distinct recognizable images in distinct scenes plus shared-image/different-fit use; restart services, verify byte hashes/registry/ledger/registrations and construct a current mixed-image/graphics handoff.
- [ ] 6.2 Run real producer/finalizer, selected package import, explicit approval and production renderer on that temporary project; inspect package byte identity and canonical scene-time browser snapshots plus decoded final-video frames proving intended image, fit/orientation and narration/caption timing. Retain review evidence and inspect it; do not mutate operator projects.
- [ ] 6.3 Exercise invalid/corrupt/animated/video input, limits, stale authority, transaction interruption/restart, source/destination containment and replacement preservation through public production surfaces; verify a tampered/missing frozen asset blocks readiness with exact recovery.
- [ ] 6.4 Verify guided graphic-to-image edit/reapproval/reconciliation on an already-materialized project, then fresh package/request/render; preserve previous output and unrelated verified assignments. A manually pre-populated image project alone does not satisfy this acceptance path.

## 7. Documentation and integration closure

- [ ] 7.1 Document image formats/limits/configuration, dependency install/capability recovery, permission/lock/transaction recovery, scene workflow, preview/framing, source metadata distinction, retention, legacy-package regeneration and rollback compatibility in README/render-package docs. Record future video mute versus exclusive-audible-interval behavior without advertising implemented support.
- [ ] 7.2 Run the new focused suite and relevant artifact/approval/asset/materialization/shell/package/producer/renderer regression suites, `npm run build`, full `npm test`, strict OpenSpec validation and diff checks. Execute real render proof separately when opt-in; report any unavailable proof honestly and keep affected closure Open.
- [ ] 7.3 Audit startup→route→client→scene UI→package→render and public/dependency/configuration surfaces against `integration-audits.md`; reconcile project/local ledgers with concrete evidence. Close image obligations only after verification; planned video/source deferrals require verified graceful behavior and named trigger ownership before Deferred status.

### Phase 1 execution notes

- User approved Phase 1 (Sections 1–2, eight tasks) and interface approach on 2026-10-16. User also approved moving each RED case from fixture task 1.1 to its implementing task (1.2, 1.3 or 2.1), preserving per-task RED–GREEN sequencing. Stable test directory: `tests/27_scene-image-intake/`.
- Task 1.1: test infrastructure / not runtime-facing. `npm test -- tests/27_scene-image-intake/image-baseline.test.ts` → 8 passed; `npm run build` → passed. Full decoding confirms actual static fixtures, orientation and animated frame evidence, corrupt files fail decoding, existing public store freezes original bytes, and pre-change artifact/absent-presentation hashes are pinned. Fixture check uses installed sharp 0.34.5; task 2.1 owns pinned direct production dependency and typed capability recovery (ICL-4/PIL-35 remains Open). `tsx` hash probe initially hit sandbox IPC denial and passed outside sandbox. No application/runtime readiness claimed.
- Startup audit: project index 29 Closed / 1 Deferred / 1 In progress / 6 Open; local ledger 6 Open. All index locations/statuses/titles and local PIL links resolve. No declared formal blocking change. PIL-32–35 are owned by this change; PIL-36/37 remain Open until their named graceful behavior is verified; PIL-31 is unrelated and unchanged.

### Task 1.2 issue pause — resolved by user decision 2026-10-16

- Task 1.2 remains unchecked. Public RED command `npm test -- tests/27_scene-image-intake/supplied-image-intent.test.ts` initially produced 4 failures / 5 passes (unsupported supplied-image, whitespace brief validation, service rejection). Partial implementation now produces 8 passes / 1 failure: `atomically saves coherent intent, preserves linkage, invalidates only storyboard semantics, and keeps no-op versions` expects Script approval `current`, receives `stale`. The no-op portion follows that assertion and is not yet proven.
- Root cause: `createApprovalMetadata` in `src/artifacts/research-script-storyboard-artifact-service.ts` uses the active shared artifact-set version for every stage. `readApproval` in `src/approvals/approval-workflow-service.ts` requires matching artifactId, version AND stage hash. Thus Storyboard-only content change is the only reported `approvalChanges` stage, but the bundle version stales existing Script/Research approvals too. Approval behavior is pre-existing and has not been changed.
- Artifact conflict: task 1.2 asks for stage-specific approval invalidation; design decisions 1 and 6 and proposal require preserving existing approval/timeline gates. The approved checkpoint also expected unchanged Script approval. This requires an explicit contract choice rather than silently relaxing approval identity checks.
- Recommended artifact update (not yet accepted): preserve existing bundle-version approval semantics; specify stage-specific *content change reporting*, disclose actual cross-stage reapproval/downstream effects in design/specs/tasks/UI proof, and verify them through public approval reads. Alternative: explicitly expand scope to stable per-stage approval version identity, compatibility/migration and downstream narration/timeline/package regression proof. Wait for user choice before changing this behavior or the failing expectation.
- Partial public surfaces: additive exported `SuppliedImageVisualRequirement` under schema 3; optional `EditArtifactInput.expectedVersion: {version, hash}` required for supplied-image structured edits; issue code `artifact-edit-conflict`; requirement IDs preserved; brief/visualDescription saved together; pre-import guard recheck. No HTTP/UI wiring or transactional locking claimed (later tasks remain owners).
- ICL-2/PIL-33 In progress; all other local records Open. Task 1.1 is complete; 1.2–7.3 remain pending. No section or phase completion/handoff claimed.

- Issue-pause verification: `npm run build` and `git diff --check` passed; `openspec validate add-scene-image-intake --strict` passed. Existing relevant selection `npm test -- tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/14_structured-visual-asset-materialization/artifact-visual-requirement-schema.test.ts tests/14_structured-visual-asset-materialization/artifact-visual-requirement-service.test.ts tests/27_scene-image-intake/image-baseline.test.ts` → 23 files / 85 tests passed after updating exhaustive kind/issue lists for the additive contract. New intent suite remains 8 passed / 1 failed pending the approval decision. Local counts: 5 Open / 1 In progress; project counts: 29 Closed / 1 Deferred / 2 In progress / 5 Open. No full-suite/phase/runtime completion claimed.

- User chose option 1: preserve existing approval rules. The shared bundle version remains authoritative for every editorial approval; a Storyboard-only edit reports only Storyboard content changes, but existing Research/Script approvals become stale too. Design/specs/tasks now require truthful reapproval/downstream guidance; no per-stage version migration or approval comparison relaxation is authorized. Previous pause evidence above is historical, not a remaining decision.

- Task 1.2 completed at boundary-implementation level under the user's option 1 decision. The original approval test expectation was corrected to the accepted contract, not implemented by weakening approval rules. Final public intent suite: 10 passed, including a newer edit injected during source dependency reads. Focused selection: 95 passed; build/strict validation/diff passed. ICL-2/PIL-33 remains In progress for Phase 2 reachability and task 6.4 lifecycle proof.

- Task 1.3 (behavior / boundary implementation): initial RED `npm test -- tests/27_scene-image-intake/image-presentation.test.ts` → 11 failures / 1 pass (unchecked presentation and absent image operation). An additional RED proved omitted presentation could bypass image policy; wrapper now rejects it. GREEN: same file → 13 passed; `npm test -- tests/27_scene-image-intake tests/14_structured-visual-asset-materialization tests/04_asset-rights-registry` → 30 files / 143 tests passed before the additional legacy-default case; final single-file suite and `npm run build` / diff check passed. Added `ImagePresentation`, optional fulfillment.presentation, image-requirement-mismatch, full requirement definition on injected storyboard reads, and separate `SceneImageCandidateIntakeService.resolveImageCandidate` extending the unchanged generic interface. Fit-only updates reuse exact registry state; legacy absent fit repeats as contain without inserting fields. Source-capture requires matching declared source identity; approved-asset requires exact identity/bytes/metadata; graphic/typography/footage and clip categories reject. Tasks 2.1–3.4 own full decode, expected-authority activation, production definitions/wiring and HTTP reachability. ICL-1/PIL-32 now In progress; ICL-2/PIL-33 stays In progress.

### Section 1 verified boundary — user selected handoff

- Progress: 4/28 tasks complete; Phase 1: 4/8, Section 1 complete. Section 2 has not begun. No phase handoff or runtime-completion claim. User's option 1 approval decision is implemented in the artifacts/tests; existing approval rules are unchanged.
- Task 1.4 classification: behavior / boundary implementation. RED: new public reconciliation factory missing (16 applicable cases; an incorrect inspector import was corrected), then explicit tests exposed silent stale-ledger rebinding through both candidate flows (2 failing cases) and ordinary fulfillment mutation (1 failing case). GREEN: `npm test -- tests/27_scene-image-intake` → 57 passed, including 24 reconciliation cases. Complete coverage/version history, chosen versus unchosen unchanged assignments, changed/new/removed requirements, missing/wrong history with explicit reset, source/asset/brief/kind comparisons, exact declaration and media/hash/size checks, stale approval/registry/ledger/bytes and expected persistence hash are covered. Unknown rights remain warnings; unchanged graphics can carry.
- Broad section regression command: `npm test -- tests/27_scene-image-intake tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization tests/23_repair-render-package-input-preparation` outside sandbox → 62 files / 340 passed / 2 opt-in creative-smoke tests skipped. The final added positive graphic carry-forward case then passed in the 57-test focused suite; no production behavior changed after the broad pass. Inside sandbox the broad selection had 17 subprocess empty-JSON failures; identical outside-sandbox command passed every producer/finalizer/selected-import assertion. This matches the project's recorded sandbox subprocess-output issue; no subprocess code was changed.
- `npm run build`, `openspec validate add-scene-image-intake --strict`, `git diff --check` → passed. No image HTTP/browser/final-render proof yet. New tests use disposable roots with cleanup, never operator projects.
- Public surfaces carried: schema-3 `SuppliedImageVisualRequirement`; `EditArtifactInput.expectedVersion: {version, hash}` required for image intent, new issue `artifact-edit-conflict`; per-fulfillment optional `presentation: {fit: "contain" | "cover"}`, absent means contain without rewriting stored hash; `SceneImageCandidateIntakeService.resolveImageCandidate` requires presentation while the prior generic intake interface stays compatible; `VisualMaterializationStoryboardRequirementInput.definition?: VisualRequirement` is required evidence for source/approved-asset constraints and reviewed semantic carry-forward. Production readers still need to populate it (tasks 2.2/3.1).
- Reconciliation public surface: exported `createVisualReconciliationService`/`VisualReconciliationService` with read-only `review({projectId})` and explicit `reconcile({projectId,expected,mode,reviewed})`; expected = `{storyboard, materializationHash, registryHash}`; mode = `carry-forward | reset`; reviewed = exact scene/requirement pairs. Review status = `review | blocked`; reasons = `unchanged-verified | requirement-changed | history-unavailable | fulfillment-unverified | unresolved`. Only explicitly selected eligible entries carry; reset accepts no selected entries. Historical reader must resolve and verify the exact historical artifact/version/hash; it must not synthesize evidence from current state.
- Persistence surface: `save({projectId,materialization,expectedHash?})` rejects a hash already stale when active state is read. This is NOT a cross-process atomic compare-and-swap: task 2.3 must hold the shared project lock across current-authority rereads and asynchronous document/file/registration writes, with recoverable transaction evidence. Task 2.2 owns exact production repository/history readers, task 2.4 their real persisted restart proof, and Phase 2 owns default startup/routes/UI reachability.
- Ledgers: project `planning/integration-ledger.md` (active/index), `planning/integration-ledger-closed.md` (archive), local block in this file. ICL-1/PIL-32 and ICL-2/PIL-33 In progress; ICL-3–6/PIL-34–37 Open. No Closed/Deferred transition. Project counts: 29 Closed / 1 Deferred / 3 In progress / 4 Open (PIL-31 remains unrelated). No formal blocking change or new runtime dependency in Section 1; task 2.1 owns pinned direct decoder/parser dependencies and capability/setup proof.
- Continuation assessment: substantial context already loaded across editorial/approval/asset/materialization contracts, two user decisions, persistence guards and regression evidence. Section 2 has four heavy tasks involving native decode/limits, real repository construction, cross-process locking and journal/restart recovery, then persisted idempotency/containment/concurrency proof. Recommend a fresh-session mid-phase handoff to protect reasoning quality. Recoverability is strong: current contracts and user decisions are explicit in code/artifacts, exact evidence is durable, and the next task is unambiguously 2.1 in `tests/27_scene-image-intake/`. User subsequently chose “write the handoff”; the authoritative MID-PHASE-HANDOFF:1 block is inline after task 1.4. Section 2 remains untouched.
