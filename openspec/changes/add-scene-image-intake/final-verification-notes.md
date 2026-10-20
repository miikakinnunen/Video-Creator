# Final verification — 2026-10-20

Change: add-scene-image-intake · schema: spec-driven · branch:
add-scene-image-intake. Phase 4 resumed from the verified Section 6 handoff;
Section 7 closes documentation, regression and integration obligations. No
application/test/dependency code changed in this closure session. The accepted
Phase 4 interfaces and renderer execution adapter remain unchanged.

## Executed gates

All runtime commands used approved execution outside the sandbox with disposable
projects. The initial sandbox resume run failed on localhost EPERM and captured
subprocess output; the unchanged outside-sandbox command passed. No assertion
was weakened. Exact logs are retained in `design-evidence/section-7/`.

| Command | Current result |
|---|---|
| `npm test -- tests/27_scene-image-intake tests/10_storyboard-renderer-output tests/15_render-package-handoff-lifecycle tests/16_video-render-package-skill tests/17_complete-local-render-runtime tests/19_fix-render-package-handoff-selection tests/23_repair-render-package-input-preparation --maxWorkers=2` | 99 files / 569 passed; five opt-in tests skipped; 63.48s |
| `npm test -- --maxWorkers=2` | 320 files passed / five skipped; 1,452 tests passed / six skipped; 100.13s |
| `npm run build` after the full suite | Passed, tsc --noEmit |
| `env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm test -- tests/27_scene-image-intake/image-real-render.test.ts tests/27_scene-image-intake/render-package-execution-browser.test.ts --maxWorkers=2` | Two passed; 63.83s |
| `env VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF=1 npm run test:e2e -- tests/27_scene-image-intake/image-intent.playwright.ts tests/27_scene-image-intake/image-attachment.playwright.ts tests/27_scene-image-intake/image-reconciliation.playwright.ts tests/27_scene-image-intake/image-guided-lifecycle.playwright.ts` | Six passed; 2.1m; desktop/narrow and guided two-render acceptance |
| `openspec validate add-scene-image-intake --strict` | Passed |
| `git diff --check` | Passed |
| Local documentation link targets; direct dependency/lock pins; index/record/local-link cross-check | Passed |

The full suite includes artifact, approval, registry, materialization, shell,
package, producer and renderer regressions. The two image render cases were
executed separately rather than counting their normal opt-in skips as proof.
Other existing opt-in suites remain skipped; this change does not claim they
ran. The final gate uses these results against unchanged runtime/test code;
subsequent edits only record documentation, evidence and ledger state.

Root proof: `/tmp/scene-image-render-proof-maSlPX/` (32s 1280×720 H.264 video,
audio, canonical scene snapshots, six decoded frames, exact frozen bytes and
every narration marker/silence interval). HyperFrames lint has zero errors and
three reviewed warnings; validate/inspect have zero errors. Inspected current
Fit portrait, shared Fill crop and distinct checkerboard frames. Nested probe:
`/tmp/scene-image-execution-browser-evidence-99mfLk/`, including actual child
CSS, sibling image/audio and module-relative imports, decoded pixels/audio,
source hashes and owned-copy cleanup. Its explicit screenshot capture profile
(`--low-memory-mode`) remains a limitation of that small probe; the root/guided
proofs use the unchanged application default profile.

Guided proof: `/tmp/scene-image-guided-proof-EVLw6p/`. Real UI intent save,
all-three-stage explicit reapproval, review/reconciliation, new image attachment,
fresh request/producer/finalizer/selected import/approval and two production
renders pass. The driver independently compares every previous member/output
byte, unrelated assignments, successor pixels, canonical audio markers/silence
and execution-copy cleanup. Inspected the current successor image/caption and
narrow persisted assignment. Synthetic source/speech/alignment are fixture
boundaries; no TTS, creative quality or publish approval is inferred.

## Public and runtime surface sweep

Reviewed the whole-change surface set from proposal/design/specs/tasks, phase
handoffs and `git diff 2d79545..HEAD`, including these call/registration seams:

- `src/index.ts`, `src/artifacts/index.ts`, artifact validation/edit/serialization
  and approval service: additive schema-3 supplied-image, guarded bundle identity,
  coherent brief/description, stable IDs/linkage, no-op hashes, stage-specific
  content changes and complete shared-version approval freshness. Reapproval
  retains superseded active authority in history for exact reconciliation.
- `src/visual-materialization/production-visual-runtime.ts`,
  `production-scene-images.ts`, decoder/store/repository, activation/coordinator,
  registered reader and reconciliation factories: actual production dependencies,
  current authority and expected identities, complete coverage, contained raw
  bytes, write-ahead recovery and cross-process exclusion. Workspace registration
  and producer writes share the lock. Reads do not silently reconcile.
- `src/backend/start.ts`, `server.ts`, `scene-image-routes.ts`: default startup
  injects sceneImages and runs recovery for discovered projects. Guarded artifact
  edit and bounded one-file multipart delegate domain mutations. GET visuals,
  registered-ID preview, presentation and reconciliation are reachable. Preview
  verifies bytes, MIME/nosniff/no-store and rejects path/foreign-asset authority.
- `src/shared/scene-image-contracts.ts`, shared exports,
  `src/frontend/api-client.ts`, App, intent/media/reconciliation panels and state:
  real FormData bytes, validated DTOs, independent partial resources, saved/draft
  distinction, selection ownership, explicit review/approval and typed recovery.
  Render links to the owning scene and refreshes authoritative workflow state.
- Package index/manifest/hashing/input and production upstream readers,
  preparation inspector/request builder, visual authorization/producer, entrypoint
  command, selected handoff import and repository skill/finalizer: exhaustive
  sceneImageUses, exact live member evidence, per-use framing, pinned requests,
  scoped graphics recording and previous-valid preservation. Current registry
  reads prefer inspectAssetRegistry rather than taking a mutation lease.
- `src/render/production-render-runtime.ts`, renderer service,
  `render-package-execution-preparer.ts` and root exports: real default preparer,
  declared-member copy verification, exclusive attempt ownership, static document
  lowering, post-copy approval/input revalidation, source-bound diagnostics and
  cleanup before output inspection/promotion. Approved bytes and clock remain
  immutable. Existing no-shell command builder contract is retained.

Production/API/client/UI/package/render reachability is proved by default-startup
HTTP, restart, real producer subprocess and browser/render tests, rather than
only injected repositories. Exact failure and acceptance mappings include
`supplied-image-intent`, `image-presentation`, `visual-reconciliation`,
`production-intake-repository`, `coordinated-image-activation`,
`persisted-image-lifecycle`, `production-image-runtime`, `default-image-http`,
`image-mutation-routes`, `image-read-routes`, client/UI/refresh/ownership tests,
package-image contract/input/authoring/lifecycle tests, full-lifecycle/recovery,
execution/worker tests and the real drivers above, all under the stable
`tests/27_scene-image-intake/` directory.

### Exact values and conventions to retain

The public contracts and current validators/tests enforce these complete value
sets. Extension must update the domain, DTO validation and consumers together:

- `VisualRequirementKind`: generated-graphic, source-capture, approved-asset,
  footage-placeholder, supplied-image, typography-only (`src/artifacts/index.ts`).
- `ImagePresentation.fit`: contain, cover. Missing legacy presentation reads as
  contain without inserting a persisted field or changing legacy hashes
  (`src/visual-materialization/index.ts`, `visual-materialization.ts`).
- Decoder result: verified, rejected. Rejection reason: unsupported, animated,
  decode-failed, encoded-limit, pixel-limit, dimension-limit,
  invalid-configuration, decoder-unavailable (`static-scene-image-decoder.ts`).
  Generic candidate reasons additionally include missing, unsafe, remote-only,
  inspection-failed and promotion-failed (`media-candidate-store.ts`).
- Intake result: materialized, unchanged, rejected, blocked, invalid, failed.
  Registered reader: verified, not-found, blocked, unavailable. Coordinator:
  completed, blocked. Recovery: recovered, blocked.
- Scene-state response: ready, blocked. Scene readiness: ready, unresolved,
  blocked, stale. Mutation DTO success: materialized, saved, unchanged.
- Reconciliation review: review, blocked; mode: carry-forward, reset; reasons:
  unchanged-verified, requirement-changed, history-unavailable,
  fulfillment-unverified, unresolved (`visual-reconciliation-service.ts` and
  `src/shared/scene-image-contracts.ts`).
- Transaction journal schemaVersion 1: pending, committed, rolled-back.
  Fault seams: after-promotion, after-registry-write, after-ledger-write,
  after-registration (`coordinated-visual-intake-activation.ts`).

`SceneImageExpected` binds exact storyboard/approval, registryHash,
materializationHash and previousFulfillmentHash; the latter hashes accept the
literal absent sentinel where appropriate. These guard saved state, never prove
file identity. Preserve raw media hashes versus UTF-8 workspace registrations.
Manifest `video-render-package.v1` / version 1 remains unchanged;
`sceneImageUses` is optional only when no current image assignment requires it.
`render-package-visual-authorization.v1` pins images without authorizing intake.
`render-package-execution.v1` is attempt evidence, not package authoring authority.

Routes are exactly `/api/projects/:projectId/visuals`, `/visuals/images`,
`/visuals/images/:assetId`, `/visuals/presentation`, `/visuals/reconciliation`.
Multipart fields are image and metadata. Root exports include
createRenderPackageExecutionPreparer; prepare returns cwd, entrypoint,
diagnosticsPath and cleanup. Execution evidence is
`artifacts/render/attempts/<id>/workspace/package-execution.json`; the owned view
is its package-execution sibling directory. Keep the shared
`.render-package-visuals.lock` and
`artifacts/visual-materialization/intake-transactions/` recovery conventions.

Declaration anchors at final review: `src/artifacts/index.ts:12`,
`src/visual-materialization/index.ts:118`,
`src/visual-materialization/scene-image-authority.ts:8`,
`src/backend/scene-image-routes.ts:21`,
`src/render/render-package-execution-preparer.ts:15` and `:95`, and
`src/visual-materialization/project-visual-mutation-coordinator.ts:8`.

Authored visible use is not established by a valid manifest/hash or render exit
alone. Retain independent recognizable-image frame and audio timing proof when
changing producer or execution semantics. The approved design amendment 6a
records why cwd-only execution was rejected. No unapproved design divergence
remains. Hard termination may retain attempt storage; the documented stopped-owner
manual cleanup and fresh isolated retry are the supported recovery.

## Dependency and configuration closure

No formal blocked-by metadata exists. Reswept all consumed capability surfaces
from `integration-audits.md`: editorial import/edit/validation/claims/review,
approval freshness/history/invalidation/unlocks, registry registration/metadata/
rights/usage/legacy verification, workspace discovery/validation/registration/
recovery, materialization prepare/resolve/declaration/failure/readiness,
package import/history/approval/execution/quality, handoff creation/selection/
result/rerun, canonical timeline generation/readiness and shell/source recovery.
Existing scriptable operations and owning shell surfaces remain available.
No relevant consumed operation is silently orphaned. Editorial in-app agent
execution remains validly Deferred PIL-6, not claimed by image intake. Video and
source screenshot bytes have the concrete owners below. Media-library, effects,
standalone media CLI and garbage collection remain unadvertised product exclusions.

Reviewed relevant archived PIL-12/27/28/29 as foundations; their required
closure is still reachable and covered by current materialization/preparation/
producer/package regression and actual render evidence. Their indexed Closed
status is retained, without relabeling historical proof as new image proof.
PIL-6's manual import and empty handoff behavior pass current shell tests.

| Requirement | Setup, failure and executed evidence |
|---|---|
| Native decoder/multipart | sharp 0.34.5 and multipart 10.1.4 are direct/locked. npm ci includes native optional packages; npm rebuild sharp/restart recovery. Full decode and default HTTP missing-decoder/invalid-limit matrix pass. Missing required JS modules name the package at startup; docs direct restoration with npm ci. |
| Execution parsers | parse5 8.0.1, postcss-value-parser 4.2.0, es-module-lexer 1.7.0 direct/locked; npm ci setup. Actual root/nested/module/browser execution and unsafe-reference boundary tests pass. |
| Limits | Defaults 20 MiB, 40,000,000 pixels, 16384 dimension, one frame. Embedded sceneImageOptions.limits only; no new env/settings. Invalid options produce actionable correction; stream/decode limits pass actual HTTP and adapter tests. |
| Workspace/storage/lease/journal | Existing workspace root override; contained writable directories. Startup recovery, fault-injected actual process interruptions, stale authority, shared-byte retention, lock/storage failures and cleanup pass. Docs give stopped-owner and divergent-state recovery. |
| Renderer tools | Existing Node >=22/tsx, repository HyperFrames, Chrome/Chromium, FFmpeg/FFprobe and 1 GiB default disk preflight. Existing missing-tool/capability checks pass; current actual root/guided/probe renders prove installed tools. README/render-package docs retain setup. |
| Design tooling | Development-only Open Design; retained accepted handoff, image extension, critique/browser evidence and recorded daemon/Codex-path recovery are linked from docs. Production image use requires no daemon/model/credential. |
| Network/configuration | Existing frontend/backend origin and project-scoped preview only; no new port, provider, credential, database, bucket, webhook or app feature flag. VIDEO_CREATOR_SCENE_IMAGE_RENDER_PROOF is documented test-only opt-in. |

## Closure checklist and ledger disposition

All six checks pass for each image record: implemented, reachable, verified,
configuration-safe, dependency-complete and current verification field. Concrete
proof is the current gates above plus the retained phase/Section 6 evidence:

| Local/project record | Final disposition |
|---|---|
| ICL-1 / PIL-32 | Closed: durable byte intake, current-authority activation, shared lease/journal rollback/restart and default HTTP lifecycle/recovery. |
| ICL-2 / PIL-33 | Closed: accepted design, guarded edit/reapproval, accessible explicit attachment/framing, reviewed reconciliation, ownership/partial resources and current desktop/narrow/guided browser proof. |
| ICL-3 / PIL-34 | Closed: exact frozen image/fit package contracts, real producer/finalizer/selected import/approval and visible root/nested successor render with history preservation and canonical timing. |
| ICL-4 / PIL-35 | Closed: pinned dependencies, validated limits, actionable capability/storage/lock recovery and discoverable installation/retention/rollback/stopped-owner cleanup guidance. |
| ICL-5 / PIL-36 | Deferred: current UI and normal HTTP reject video and expose no clip-audio controls. Trigger: operator video intake after image-first delivery; owns mute versus narration-exclusive audible intervals, timeline/caption/audio/package/renderer work and remaining codec/segment decisions. |
| ICL-6 / PIL-37 | Deferred: Sources explicitly records screenshot metadata only and preserves existing recovery. Trigger: implementing real source-evidence screenshot byte upload. Actual scene attachment remains separate. |

Project index/active: `planning/integration-ledger.md`; closed archive:
`planning/integration-ledger-closed.md`; local ledger remains inline in tasks.md.
37 rows: 33 Closed / three Deferred / one In progress. Local: four Closed /
two Deferred, no Open/In progress. PIL-31 In progress (caption work) and the
pre-existing PIL-6 Deferred remain unrelated and unchanged. Every ID/status/
title/location and all six local links reconcile. Only PIL-32–35 move to archive.

## Evidence and cleanup

Current compact inspected frames, narrow assignment, guided reconciliation,
source-bound execution diagnostics and exact command logs are retained under
`design-evidence/section-7/`. Detailed raw video/captures remain at the printed
temporary paths above. Test-owned projects/backends/encoder processes and the
Playwright frontend server have exited; no operator project changed. Tracked
historical screenshot names overwritten by browser drivers were restored after
retaining selected current captures. No generated application artifacts remain
in the repository outside the intentional evidence folder.

Final CLI recheck reports state all_done, 28 complete / zero remaining; retained
in `design-evidence/section-7/completion.json`. A process-list check confirms
the test-owned Playwright frontend launch is stopped. Strict validation and diff
checks pass after ledger archival. All 28 tasks are complete. This is a
whole-change final gate, not a phase handoff.
