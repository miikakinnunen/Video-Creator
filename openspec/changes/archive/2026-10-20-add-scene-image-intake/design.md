## Context

The issue handoff identifies a missing production path rather than a missing asset model. `media-candidate-store.ts` stages signature-inspected content-addressed bytes; `visual-media-candidate-intake-service.ts` coordinates injected read/activate boundaries. `production-visual-runtime.ts` currently constructs registry/materialization services but not candidate intake or its transactional repository. The shell's asset POST is metadata registration; the source screenshot POST manufactures zero bytes. Neither assigns selected image bytes to a scene.

Current storyboard kinds are generated-graphic, source-capture, approved-asset, footage-placeholder, and typography-only. Approved-asset requires an existing asset ID, so it cannot represent the agreed approve-intent-first workflow. The canonical production timeline remains the only rendering clock. Package preparation allows unresolved original graphics but blocks unresolved media requirements. Producer recording is deliberately limited to graphics; external authoring must consume supplied images without gaining registry mutation authority.

Dependencies are already archived capabilities, not new blocking changes: research-script-storyboard-artifacts, approval-workflow, asset-rights-registry, project-workspace-manifest, visual-asset-materialization, render-package-lifecycle, agent-skill-handoff, production-timeline, and local-frontend-backend-shell. Existing PIL-12, PIL-27, PIL-28 and PIL-29 describe shipped foundations, not proof of production image intake. PIL-31's remaining caption audit is independent; this change does not close or depend on it.

## Goals / Non-Goals

**Goals:** Let an operator change visual intent through review, attach actual static image bytes to an approved scene, inspect persisted status/framing, replace safely, and prove the image appears at the correct canonical time in an approved rendered package. Keep file readiness, editorial approval, rights warnings, package approval and publish review distinct.

**Non-Goals:** Video upload/playback, animated images, SVG, clip audio controls, image manipulation, a media library, bulk upload, media deletion/garbage collection, real source-evidence byte upload, changing narration timing, in-app agent execution, or automatic package regeneration/approval. Future video scope is recorded below rather than exposed as a working control.

## Decisions

### 1. Represent supplied-image intent before asset identity

Add `supplied-image` with stable requirementId and non-empty brief to the existing schema-3 visual-requirement union, validator, serializer, edit contracts, handoff guidance and exhaustive consumers. This is an additive kind: existing supported storyboards remain valid without migration or automatic rewrites. Older application versions will reject the new kind; document this rollback limitation. Do not repurpose footage-placeholder or weaken approved-asset's required identity.

Preserve the existing Open Design source-of-truth requirement: retrieve the retained redesign handoff, author/review the added image interactions there, and retain critique and browser-preview evidence before React translation. Missing design-project access is an explicit UI implementation prerequisite with recovery, not permission to invent an unrelated design system.

**Change visual to image** is a guided sequence on a scene: review revised visual brief → explicitly save intent → review/approve updated storyboard → attach image. Reuse the structured `storyboard_visual_requirement` edit boundary and normal approval invalidation; change visualDescription coherently with the brief in the same artifact save. Preserve scene/requirement IDs and script linkage. Show actual downstream effects returned by services. Do not promise a scene-local approval: storyboard approval remains version-bound for the complete storyboard. Preserve the existing shared artifact-bundle version for all editorial approvals: a Storyboard-only edit reports a Storyboard content change, but also stales prior Research/Script approvals through the version change even when their hashes are unchanged. The workflow must disclose and guide every actual reapproval and downstream recovery returned by existing services. Per-stage approval versions are outside this change (user decision 2026-10-16).

For this first version the picker is enabled after approval. No durable preapproval upload draft is introduced. Cancel before saving leaves state unchanged; cancel after saving leaves the visible edited, unapproved storyboard. A failed later attachment does not undo an already accepted editorial edit. This avoids a hidden multi-step transaction spanning human review.

An image may satisfy `supplied-image`; existing source-capture requires its source linkage, and approved-asset must match its specified asset identity. An arbitrary image cannot directly fulfill generated-graphic, typography-only or footage-placeholder; use the guided intent change first. Replacement within supplied-image changes fulfillment, not storyboard intent; operators must edit the brief if their intended content changes. Existing non-image lower-level contracts are not removed.

### 2. Keep framing on each scene use

Extend registered-asset fulfillment with optional image presentation `{ fit: "contain" | "cover" }`, default contain for legacy entries. Display Fit / Fill with a centered preview; contain preserves the entire image, cover center-crops. Use orientation-aware dimensions and the same orientation/framing behavior in preview and composition. No adjustable crop position, layers or effects.

Presentation is meaningful ledger content and participates in semantic hashing/versioning. Two scenes can reuse identical frozen image bytes with different fit choices. Changing fit creates a new ledger identity and stales downstream packages, without manufacturing another asset record or changing storyboard approval. Legacy absent presentation retains its existing stored hash until an explicit mutation; canonical hashing must not insert new default fields into old records.

### 3. Bound actual byte intake and validate decoding

Expose a typed scene-image state GET and multipart image-attachment POST under `/api/projects/:projectId/visuals`, plus project/asset-ID preview GET and explicit reconciliation operation. Exact route spelling is an implementation detail documented with the client. The attachment contains one file, bounded metadata, scene/requirement IDs, fit, expected storyboard artifact/approval identity, expected registry/ledger identities (including an explicit absent sentinel), and expected previous fulfillment for replacement. Never accept browser filesystem paths or client-asserted hashes as file evidence.

Stream one multipart file into a server-owned project-contained temporary directory with opaque names. Enforce limits during streaming, before unbounded buffering: default 20 MiB encoded bytes, 40 megapixels decoded, 16384 pixels per dimension, and one frame/page. These are configurable validated startup options with documented defaults, not new environment variables. Enforce both streaming and post-inspection limits. PNG, JPEG and static WebP are the initial allowlist; reject GIF, APNG/animated WebP, SVG, MP4/WebM and all other input with image-only recovery guidance. Check signatures AND complete decoding, not just metadata or extension; truncated signatures are not valid fixtures.

Use a bounded local decoder adapter. The lockfile already includes sharp 0.34.5 transitively; if used, promote it to a pinned direct runtime dependency, run full decode without rewriting accepted original bytes, reject multi-frame content, and account for EXIF orientation. Declare a compatible multipart parser directly rather than relying on transitive imports. Missing decoder capability returns a typed unavailable result with install/rebuild guidance, never signature-only success. Decoder/parser package setup belongs in README and the lockfile; no provider credential or additional daemon is needed.

Check both source AND destination directory/file realpath containment, including symlinked intake/assets directories, before writes and promotion. Clean partial uploads on size failure, abort and rejection; remove stale temporary files on startup without touching promoted media. Do not use original filenames as paths. Enforce bounded metadata, source/project linkage, and supported rights/approval values. Keep existing non-blocking rights behavior and do not infer licensed/approved status from a file upload.

### 4. Own coordinated activation in a production repository

Construct candidate store, decoder, intake service and repository in `createProductionVisualRuntime`; inject them into default backend startup. Keep routes thin. The repository reads exact current approved storyboard, registry, ledger and workspace registration state, and rechecks it at activation after upload/inspection. Cooperatively serialize conflicting visual/registry operations across backend and producer processes with a project-scoped lock and optimistic identity guards. A process-local Set alone is insufficient. Stale locks produce explicit recovery rather than automatic lock stealing.

The activation boundary promotes bytes, stores registered asset identity and intended usage, writes a versioned complete ledger, and updates workspace registrations as one recoverable operation. Reuse existing domain persistence helpers; do not let route handlers write registries or manifests. Stage candidate documents and record enough journal/backup state to restore the last consistent version if activation or registration fails or the process stops mid-commit. On restart reconcile an unfinished transaction before admitting new mutations. Never delete shared/already-existing media during rollback. Repeated identical bytes, metadata, use and fit are unchanged; changed bytes create a new asset identity. Keep historical records/packages, and distinguish historical intended use from active ledger assignment.

### 5. Reconcile changed storyboard authority explicitly

Existing prepareForAuthoring intentionally refuses stale ledgers. Preserve that rule. After storyboard approval changes, offer **Review visual assignments**: compare current approved requirements against the historical storyboard identified by the ledger. Offer carry-forward only for semantically unchanged requirements (including brief, kind, source/asset identities) with reverified media/declarations and matching scene IDs. Operator explicitly confirms the reviewed set; changed/new requirements become unresolved, removed requirements leave active coverage, and old versions remain inspectable. No fuzzy matching or carry-forward by requirementId alone. Missing historical evidence blocks carry-forward; offer an explicit reset of current coverage to unresolved, preserving history.

Reconciliation checks current expected authority at commit, produces a new complete version under the new approval, and does not mark unresolved scenes ready. Attachment to one scene must not silently rebind stale fulfillment for other scenes. This recovery is necessary to make the guided edit usable in an already-materialized project.

### 6. Make package consumption explicit and verifiable

Add optional `sceneImageUses` to video-render-package.v1, required whenever the current ledger has image fulfillments. Each use declares sceneId, requirementId, assetId, contentHash, package member path and fit. Validate exact complete image-use coverage against current ledger/registry and require byte-identical package-local frozen members. Legacy packages with no image uses remain valid where no image fulfillment requires them; an old image package missing the new declaration requires regeneration, with guidance rather than invented coverage.

Update preparation/handoff inputs and producer/finalizer guidance to carry these identities and framing. The producer incorporates approved uploaded images and retains composition freedom around them, but may not replace/ignore them, mutate registry/media, or change narration/timeline. Current graphics-only command authorization remains intact. Preserve complete member inventory and upstream freshness checks. Declaration validation proves contracts; actual browser snapshots and final render proof establish visible use and fit at canonical scene times.

Upload/replace/presentation changes do not rewrite immutable packages or launch Codex. Explain that existing requests/packages are stale and guide a fresh request → external authoring → import → review/approval → render. Whole-registry identity pinning is retained, including its coarse invalidation behavior.

### 7. Preserve honest boundaries and agreed future video behavior

Scene-media controls explicitly identify final-video assets. Keep source-evidence actions on Sources; rename the current metadata-only screenshot control and label its limitation instead of implying real byte upload. Real source-evidence upload belongs to the concrete trigger “implement actual source screenshot byte upload”; this change only verifies the truthful interim presentation.

The user has assigned video to a later delivery. That delivery must expose a mute toggle: muted footage can run under narration; audible footage owns a separate interval between narration, with narration continuing after footage audio ends. It must extend canonical timeline, captions/offsets, audio sequencing, package and renderer contracts together. Segment boundaries, short-clip behavior, encoding allowlist and transcoding remain decisions for that delivery. This image change does not add dormant playback/audio fields or claim those behaviors work.

## Risks / Trade-offs

- Whole-storyboard reapproval can create more recovery than one scene suggests → disclose actual effects and provide reviewed reconciliation; do not relax authority checks.
- Images and replacements grow storage → preserve referenced bytes; document retention and defer reference-aware cleanup.
- A valid package declaration can still be ignored by authored HTML → require recognizable fixture snapshots and actual render proof in the assigned scene, including contain/cover cases.
- Native decoder availability and corrupt/decompression-heavy input → direct dependency, bounded full decode, capability failure guidance, tests on production startup.
- Cross-document commit and concurrent producer activity → shared locking, activation-time guards, recoverable journal, fault injection and restart tests.
- Preview exposure → resolve only project-owned registered asset IDs, check current bytes/containment, return correct MIME and nosniff, never expose arbitrary path reads.

## Migration Plan

1. Add compatible contracts and focused legacy hashing fixtures. No bulk project migration or sample-project edit.
2. Wire transactional image runtime, routes and UI. Deploy together with package producer/finalizer support; document supported formats, limits, recovery and local setup.
3. Older storyboards continue to load; operators explicitly opt scenes into supplied-image and approve. Existing materialization is reconciled by explicit review, never during a read.
4. Regenerate historical image packages that lack required scene image-use declarations. Preserve previous outputs and versioned evidence.
5. Rollback application changes only against a compatible project backup or a version that understands supplied-image/presentation/sceneImageUses; old binaries must not rewrite unfamiliar records. Do not delete frozen assets to roll back.

## Open Questions

No blocking product question remains for image scope. Implementation must verify the exact multipart/decoder APIs against installed or official documentation and record pinned direct dependencies; the behavior and failure contract above are fixed. Future video decisions listed above remain outside this proposal.

### 6a. Renderer-owned execution view for nested packages

User-authorized 2026-10-19 after visible successor proof exposed HyperFrames 0.7.26 resolving top-level HTML assets from package cwd. Add an injected attempt-local execution preparer in the production renderer. Copy only validated declared members, verify their exact original byte identities and containment, and lower static document references against each original HTML member into one package serving root. Preserve external stylesheet/module file-relative semantics. Never rewrite approved package members or metadata. Bind an attempt-local diagnostic record to the source package hash/version/approval and transformed execution documents; exclusively own and clean the execution view on success/failure. Support root/nested entrypoints and package-contained child/sibling image/audio references with decoded-video proof and retained history. This is deterministic execution adaptation, not new authoring, intake or approval authority. Existing package schemas and canonical timeline remain unchanged. See phase-4-render-path-decision.md for investigation, authorization and evidence.
