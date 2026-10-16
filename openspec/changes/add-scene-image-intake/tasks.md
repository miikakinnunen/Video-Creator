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
> Proposal audit: `integration-audits.md`. All verification below is planned, not executed.

#### ICL-1: Production scene image intake must activate durable verified state

Status: Open
Project row: PIL-32
Source: Issue handoff, accepted session decisions, design and integration-audits.md
Needed by: `add-scene-image-intake`
Required closure:
- Construct production candidate store, bounded decoder, current-authority repository and shared lock; coordinate media, registry, ledger and workspace registrations.
- Verify source/destination containment, activation-time guards, rollback, shared-byte preservation, interrupted-transaction restart recovery and default-startup actual byte uploads.
Verification:
- Planned, not executed: Tasks 2.1–3.4 and 6.1/6.3; planned tests/27_scene-image-intake production intake, transaction fault-injection, HTTP and restart cases.

#### ICL-2: Storyboard image controls must preserve reviewed editorial authority

Status: Open
Project row: PIL-33
Source: Issue handoff, accepted session decisions, design and integration-audits.md
Needed by: `add-scene-image-intake`
Required closure:
- Expose supplied-image intent, guarded guided edit/reapproval, explicit reviewed ledger reconciliation, fit/preview/Attach/Replace and current per-scene state through default API/client/UI.
- Retain accepted Open Design provenance and reviewed new interactions before React translation; refresh dashboard/request recovery without bypassing approval or timeline gates.
Verification:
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

- [ ] 1.1 Add real static PNG/JPEG/WebP fixtures and failing public-boundary cases for supplied-image intent, valid/invalid decoding, fit identity, legacy hashes and obsolete edits in `tests/27_scene-image-intake/`.
- [ ] 1.2 Extend storyboard requirement contracts/validation/serialization and guarded structured editing with supplied-image; preserve schema-3 existing content, IDs/linkage, no-op behavior and stage-specific approval invalidation. Save visual brief/description coherently through the artifact service.
- [ ] 1.3 Extend registered image fulfillment and canonical hashing with per-scene contain/cover presentation; preserve absent-field legacy hashes and existing generic media contracts. Enforce operator image-flow kind/source/approved-asset constraints.
- [ ] 1.4 Add explicit reviewed reconciliation against current approval and historical storyboard semantics, guarded carry-forward, unresolved reset recovery, complete coverage/version history and stale-preparation preservation tests.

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
