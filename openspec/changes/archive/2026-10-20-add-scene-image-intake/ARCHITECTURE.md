# Architecture: Scene Image Intake

## What This Slice Built

Operators can attach their own static PNG, JPEG and WebP images to approved storyboard scenes, preview them, choose Fit or Fill, and replace them while preserving history. The application verifies and stores original bytes, records each scene assignment, and carries the exact image and framing into package authoring and rendering. A guided intent edit and reviewed assignment recovery support changing an existing graphic scene into an image scene without bypassing editorial or package approval.

## Module Map

Paths are relative to the repository root. The map covers production contracts, implementation and supporting setup; focused tests live in `tests/27_scene-image-intake/`.

| File | Responsibility |
|------|----------------|
| `src/artifacts/index.ts` | Defines additive schema-3 `supplied-image` intent with a stable requirement ID and nonempty brief. |
| `src/artifacts/artifact-set.ts` | Validates and hashes image intent alongside existing storyboard requirements. |
| `src/artifacts/research-script-storyboard-artifact-service.ts` | Saves guarded intent edits and matching visual descriptions while preserving scene IDs and script links. |
| `src/approvals/approval-workflow-service.ts` | Retains superseded approvals for historical review; existing approval freshness rules still apply. |
| `src/visual-materialization/index.ts` | Defines optional per-use `presentation.fit` and the public assignment contracts. |
| `src/visual-materialization/visual-materialization.ts` | Validates and hashes framing without inserting defaults into legacy records. |
| `src/visual-materialization/image-fulfillment-policy.ts` | Checks framing and whether the approved requirement permits the selected image. |
| `src/visual-materialization/scene-image-authority.ts` | Builds expected storyboard, registry, ledger and previous-assignment identities; these are concurrency guards, not proof of file contents. |
| `src/visual-materialization/static-scene-image-decoder.ts` | Fully decodes bounded static images and reports displayed dimensions; preserves original encoded bytes. |
| `src/visual-materialization/media-candidate-store.ts` | Stages and promotes content-addressed originals with strict image containment and safe cleanup. |
| `src/visual-materialization/visual-media-candidate-intake-service.ts` | Coordinates image validation, replacement and activation through an injected repository; retains generic media intake. |
| `src/visual-materialization/production-visual-intake-repository.ts` | Reads exact current documents, registered bytes and historical storyboard evidence; delegates commits. |
| `src/visual-materialization/coordinated-visual-intake-activation.ts` | Commits media, registry, versioned assignments and workspace registrations with journal-backed recovery. |
| `src/visual-materialization/project-visual-mutation-coordinator.ts` | Shares a project filesystem lock across application and producer writes; never steals locks. |
| `src/visual-materialization/materialization-input-reader.ts` | Carries complete requirement definitions and verified file evidence to assignment consumers. |
| `src/visual-materialization/materialization-persistence.ts` | Stores complete assignment versions and checks the expected previous hash. |
| `src/visual-materialization/visual-materialization-service.ts` | Refuses ordinary assignment writes against obsolete storyboard approval. |
| `src/visual-materialization/visual-reconciliation-service.ts` | Reviews exact historical requirements and explicitly carries selected verified assignments forward or resets coverage. |
| `src/visual-materialization/registered-scene-image-reader.ts` | Resolves project-owned asset IDs, verifies and decodes bytes before preview delivery. |
| `src/visual-materialization/production-scene-images.ts` | Composes image state, attachment, framing, reconciliation and recovery operations. |
| `src/visual-materialization/production-visual-runtime.ts` | Constructs production image dependencies and read-only current registry inspection. |
| `src/filesystem/contained-project-files.ts` | Resolves contained nonsymlink project paths, including safe concurrent parent creation. |
| `src/filesystem/project-document-write.ts` | Exposes document write observation so activation can journal intended writes. |
| `src/workspace/workspace-service.ts` | Coordinates workspace mutations under the shared lock; verified unchanged registrations remain read-only. |
| `src/backend/start.ts` | Injects the production image service and configurable decoder limits into default startup. |
| `src/backend/server.ts` | Registers image routes, startup recovery and guarded structured artifact edits. |
| `src/backend/scene-image-routes.ts` | Adapts bounded multipart uploads, asset-ID previews, state, framing and reconciliation to HTTP. |
| `src/shared/scene-image-contracts.ts` | Defines and validates public image requests, saved state and typed recovery responses. |
| `src/shared/shell-contracts.ts` | Adds the guarded supplied-image intent edit request. |
| `src/shared/index.ts` | Exports image HTTP contracts. |
| `src/frontend/api-client.ts` | Sends original files using FormData and validates image responses. |
| `src/frontend/scene-image-state.ts` | Loads editorial/image resources independently and ignores obsolete request completions. |
| `src/frontend/scene-image-intent-panel.tsx` | Owns explicit brief review/save and approval-gated attachment navigation. |
| `src/frontend/scene-image-media-panel.tsx` | Separates local file/framing drafts from saved assignments; exposes Attach, Replace and Save framing. |
| `src/frontend/scene-image-reconciliation-panel.tsx` | Requires explicit selection of eligible assignments or confirmation of reset. |
| `src/frontend/App.tsx` | Connects image panels, authoritative refresh and Render links to the owning scene; labels source screenshots as metadata only. |
| `src/frontend/app-state.ts` | Preserves loaded evidence when the active workflow stage is selected again. |
| `src/frontend/styles.css` | Styles image drafts, saved evidence and centered orientation-aware Fit/Fill previews at desktop and narrow widths. |
| `src/frontend/index.ts` | Exports image resource/state helpers. |
| `src/render-package/index.ts` | Defines `sceneImageUses` and current image inputs while retaining package schema version 1. |
| `src/render-package/render-package-manifest.ts` | Validates unique image uses and matching frozen-media declarations. |
| `src/render-package/render-package-hashing.ts` | Includes ordered image uses and framing in meaningful package identity. |
| `src/render-package/scene-image-uses.ts` | Projects current assignments and compares complete image use, framing and member identities. |
| `src/render-package/production-upstream-reader.ts` | Supplies verified current images and prefers nonmutating registry inspection. |
| `src/render-package/render-package-input-reader.ts` | Enforces current image coverage before package readiness, approval and execution. |
| `src/production-workflow/production-package-preparation-inspector.ts` | Exposes verified image inputs alongside pending graphics for package preparation. |
| `src/production-workflow/production-package-request-builder.ts` | Pins current image evidence into a fresh authoring request. |
| `src/production-workflow/render-package-visual-authorization.ts` | Defines read-only image evidence in the existing graphics recording authorization. |
| `src/production-workflow/render-package-visual-producer.ts` | Returns current images and rejects changed pinned images/framing; recording remains graphics-only. |
| `src/entrypoint/render-package-visual-command.ts` | Runs producer inspection/recording with production dependencies and the shared project lock. |
| `src/agent-handoff/agent-skill-handoff-service.ts` | Checks imported image declarations against the selected task's pinned evidence before activation. |
| `.codex/skills/video-render-package/scripts/finalize-manifest.ts` | Checks live image assignments and original bytes before creating, replacing or reusing a manifest. |
| `.codex/skills/video-render-package/SKILL.md` | Guides external authoring to preserve exact images, framing, canonical timing and historical members. |
| `.codex/skills/video-render-package/references/contract-map.md` | Documents image-use declarations and frozen-member contracts. |
| `.codex/skills/video-render-package/references/producer-command.md` | Documents image inspection and graphics-only recording boundaries. |
| `.codex/skills/video-render-package/references/recovery-and-report.md` | Documents stale-image recovery and truthful visual verification reporting. |
| `.codex/skills/video-render-package/references/eval-cases.json` | Adds image preservation, framing and recovery evaluation cases. |
| `src/render/render-package-execution-preparer.ts` | Builds a verified attempt-local execution copy and adapts active HTML references without modifying approved members. |
| `src/render/storyboard-renderer-service.ts` | Prepares execution, rechecks authority after copying and cleans the copy before output inspection/promotion. |
| `src/render/production-render-runtime.ts` | Installs the real execution preparer; permits explicit boundary overrides for fixtures. |
| `src/index.ts` | Exports image domain contracts and execution-preparer interfaces. |
| `package.json` | Declares pinned decoder, multipart and execution parser dependencies. |
| `package-lock.json` | Locks those runtime dependencies and native decoder installation. |
| `README.md` | Documents operator image workflow, setup, limits and recovery. |
| `docs/render-package.md` | Documents package consumption, retention, compatibility and interrupted-execution cleanup. |

## How It Fits Together

The Storyboard panel saves reviewed `supplied-image` intent through the artifact service. After explicit editorial reapproval, the client posts one original file plus metadata and saved-state guards to `/api/projects/:projectId/visuals/images`. The production service fully decodes the image, checks current authority under the shared project lock, then journals original media, registry, versioned assignments and workspace registrations. State and asset-ID preview reads expose the persisted result. Framing changes update only the assignment; reviewed reconciliation explicitly handles changed storyboard approval.

A fresh package request pins image identities and framing. External authoring copies the originals and declares `sceneImageUses`; finalization, selected-task import and package validation compare them with current evidence. After package approval, rendering verifies declared members, prepares an isolated execution copy, rechecks authority and renders against the canonical timeline.

Invalid metadata, unsupported/corrupt images and limits produce typed HTTP 400/415/413 responses; stale authority produces 409, while unavailable decoding/configuration produces 503 with recovery guidance. Busy locks or divergent recovery state return blocked results without overwriting newer work, and missing history prevents carry-forward while allowing an explicit reset. Missing/tampered package members block readiness with member-specific restore guidance; execution preparation rejects unsafe or changed inputs by throwing, which the worker handles as a failed attempt with cleanup.

## Entry Points

- `src/visual-materialization/production-scene-images.ts :: createProductionSceneImages` — start here for production composition and guarded image operations.
- `src/backend/scene-image-routes.ts :: registerSceneImageRoutes` — start here for upload, preview, state and recovery HTTP behavior.
- `src/render/render-package-execution-preparer.ts :: createRenderPackageExecutionPreparer` — start here for immutable package execution and nested media references.

## Key Decisions in Plain Language

- **What:** Approve image intent before accepting an attachment, preserving shared artifact-bundle approval rules. **Why:** Changing visual intent must remain an explicit editorial decision, including Research/Script reapproval when their shared version becomes stale.
- **What:** Store framing on each scene assignment and retain accepted original bytes, including EXIF. **Why:** Scenes can share one image with different crops, while missing legacy framing still means contain without rewriting old hashes.
- **What:** Recheck exact saved-state identities under one cross-process lock and journal coordinated writes. **Why:** Slow uploads, competing producers and interrupted commits must preserve the last consistent state and shared media.
- **What:** Require reviewed reconciliation and pin complete image uses in authoring requests/packages. **Why:** Changed approval or framing must never silently reuse obsolete assignments or previously prepared authoring authority.
- **What:** Add a renderer-owned execution copy as the approved design amendment in decision 6a. **Why:** Real successor rendering exposed nested media resolution failures, and adapting static references in an isolated copy preserves approved bytes and valid child/sibling references.

## What This Slice Does NOT Own

- Video, animation, SVG or clip-audio controls. Deferred PIL-36 owns future operator video intake, including mute versus separate audible intervals and coordinated timeline/caption/audio changes.
- Actual source-evidence screenshot upload. Sources records metadata only; deferred PIL-37 owns the future byte-upload path.
- Freeform crop positioning, effects, bulk upload, a media library, deletion or reference-aware garbage collection. Historical images, packages and outputs remain retained.
- Automatic package regeneration, approval or in-app agent execution. Existing handoff/import/review remains explicit; PIL-6 owns deferred general agent execution.
- Narration generation or retiming, caption scheduling, licensing decisions or publish approval. The existing canonical timeline and review services retain those responsibilities.
- Automatic lock stealing or cleanup after hard process termination. Stopped-owner lock/journal recovery and retained attempt storage cleanup follow the documented operator procedure.

## How to Verify

With dependencies installed, run the focused suite for domain, HTTP, restart, package and renderer boundaries:

```sh
npm test -- tests/27_scene-image-intake --maxWorkers=2
```

For the complete visible workflow, including intent edit, reapproval, reconciliation and two actual production renders:

```sh
env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm run test:e2e -- tests/27_scene-image-intake/image-guided-lifecycle.playwright.ts
```

The browser proof needs the existing HyperFrames, Chrome/Chromium and FFmpeg/FFprobe setup documented in `docs/render-package.md`, plus permission to bind local test servers. It uses disposable projects and fixture source/speech/alignment; it proves image appearance, preserved history and canonical timing rather than generated speech or creative quality. Normal test runs skip opt-in render proof.

The completed slice's [final verification notes](final-verification-notes.md) record 1,452 passing tests, a passing build, two separately enabled render tests and six browser cases, with retained evidence under `design-evidence/section-7/`.
