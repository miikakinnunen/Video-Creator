# Integration Ledger Archive

> Full Closed and Not applicable PIL records. Resolve IDs from the active
> ledger index; read archived blocks only when their evidence is relevant.

## PIL-1: Local source workflow must use real discovery, fetch, and extraction adapters instead of test-only boundaries

Status: Closed
Introduced by: fix-source-workflow-local-runtime
Needed by: Local Sources tab runtime workflow
Required closure:
- Implement Brave Search discovery, runtime fetch, and extraction adapters wired into `startLocalShellServer`.
Verification:
- `npm test -- tests/11_fix-source-workflow-local-runtime/source-runtime-adapters.test.ts tests/11_fix-source-workflow-local-runtime/local-startup-source-service.test.ts`
- `npm test`

## PIL-2: Local shell source routes and frontend controls must expose the complete source workflow without `501` under `start.sh`

Status: Closed
Introduced by: fix-source-workflow-local-runtime
Needed by: Operator source discovery, manual intake, capture, readiness approval, and recovery
Required closure:
- Add backend routes, shared contracts, frontend API methods, Sources tab controls, and refresh behavior.
Verification:
- `npm test` (280 tests)
- `npm run build`
- Runtime smoke via equivalent package scripts: `GET /sources/issues` returned 200, browser network showed source read/discover 200 and Sources tab controls rendered.

## PIL-3: Brave Search credential dependency must have actionable failure behavior and setup documentation

Status: Closed
Introduced by: fix-source-workflow-local-runtime
Needed by: Fresh local environments using automatic source discovery
Required closure:
- Return structured missing `BRAVE_SEARCH_API_KEY` guidance and document setup in repo developer docs or env example.
Verification:
- `npm test` (280 tests)
- `npm run build`
- `.env.example`/`REAMDE.md` document `BRAVE_SEARCH_API_KEY`; browser smoke showed inline missing-key issue with blank `.env`.

## PIL-4: Artifact review route must adapt active artifact sets into shell-visible review state

Status: Closed
Introduced by: surface-artifact-review-shell
Needed by: Browser review and approval of imported Research Brief, Script, and Storyboard artifacts
Required closure:
- Convert `GET /api/projects/:projectId/artifacts/active` from raw artifact-service output into the shell read model containing artifact summaries, approval summaries, and handoff summaries.
Verification:
- Backend route tests and frontend workflow tests show imported artifact content visible and approvable from Research Brief, Script, and Storyboard tabs.
- Phase 1 backend evidence: `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` (7 tests passed), `npm test` (289 tests passed), and `npm run build` passed.
- Phase 2 frontend evidence: `npm test -- tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx` (4 tests passed); the artifact scenarios verify all three review tabs, backend-supplied edit coordinates, and import feedback during refresh.
- Final gate: `npm test` (112 files, 294 tests passed) and `npm run build` passed; startup audit confirmed `createLocalShellServerDependencies` injects the real artifact service, and disposable runtime smoke reached `GET /artifacts/active` with HTTP 200.

## PIL-5: Narration preview reads must surface blocked workflow state without transport failure

Status: Closed
Introduced by: surface-artifact-review-shell
Needed by: Operator progression from approved Script to narration generation
Required closure:
- Return missing-audio or unavailable-script preview state as a readable narration preview payload while keeping mutating blocked narration operations guarded.
Verification:
- Backend route tests and frontend workflow tests show missing narration audio rendered inside the Narration/Subtitles tab without a Shell API failure.
- Phase 2 backend evidence: `npm test -- tests/12_surface-artifact-review-shell/narration-preview-route.test.ts` (1 test passed) verifies missing audio returns a blocked payload with HTTP 200.
- Phase 2 frontend evidence: `npm test -- tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx` (4 tests passed); the narration scenarios verify missing-audio guidance renders as tab content without a route alert and missing script approval remains visible after blocked generation.
- Approval-guard evidence: `npm test -- tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx tests/09_narration-subtitle-pipeline/narration-service-generation.test.ts` (7 tests passed).
- Final gate: `npm test` (112 files, 294 tests passed) and `npm run build` passed; disposable runtime smoke through the real startup graph returned HTTP 200 with `status: blocked` and `code: missing-audio` from `GET /narration/preview`.

## PIL-7: Local Kokoro and alignment prerequisites must be reproducible and fail actionably

Status: Closed
Introduced by: production-narration-timeline
Needed by: Production narration audio and speech timing on fresh local environments
Required closure:
- Pin and verify Python, Kokoro/alignment packages and models, voice, cache, language support, and FFprobe requirements.
- Add startup/first-use validation and setup documentation with actionable remediation, no raw subprocess leakage, and no silent fallback to mock audio.
Verification:
- `npm run verify:narration-runtime` reported `usable` with pinned Python/packages/models/voice/FFprobe.
- `npm test -- tests/13_production-narration-timeline/production-provider-startup.test.ts` passed actionable blocked/usable factory scenarios.
- Default startup-graph smoke constructed `kokoro-local`; real worker and FFprobe smokes produced and verified disposable WAV audio.
- `docs/narration-runtime.md` documents clean-machine setup, offline verification, and recovery.

## PIL-8: Production narration and timeline services must be reachable from local startup and operator surfaces

Status: Closed
Introduced by: production-narration-timeline
Needed by: Normal backend routes, scriptable commands, renderer preflight, and Narration/Subtitles tab workflow
Required closure:
- Construct and inject production TTS, media inspection, alignment, narration, production timeline, and renderer-reader dependencies through local startup.
- Expose current state and operations through public entrypoints, Fastify contracts, API client, and React controls.
Verification:
- Startup dependency audit, command/route smoke tests, frontend workflow test, `npm run build`, and `npm test`
- Phase 2 public timing boundary evidence: `npm test -- tests/13_production-narration-timeline/production-speech-timing-service.test.ts tests/13_production-narration-timeline/speech-alignment-adapter.test.ts` passed; normal startup/route/UI injection remains for later phases.
- Phase 3 timeline-boundary evidence: `src/timeline/index.ts` exports schema-1 input/span/readiness/version contracts through `src/index.ts`; the public export smoke and `npm run build` passed. Task 5.7 owns command reachability and Phase 4 owns startup/routes/UI.
- Phase 3 input-reader evidence: injected editorial/narration/timing/caption readers compose exact identities and deterministic typed blockers without exposing upstream layouts; task 5.7 owns command construction.
- Phase 3 command evidence: exported `runTimelineCommand` fake-driven integration tests passed generate/read/validate/readiness, including ready/missing/stale states. Phase 4 still owns local startup/routes/UI and renderer consumption.
- Phase 3 gate: `npm test` passed 133 files / 357 tests and `npm run build` passed; public-surface and dependency/config audits found no unowned Phase 3 runtime dependency. Phase 4 remains the exact startup/routes/UI/renderer owner.
- Task 6.1 renderer boundary evidence: `npm test -- tests/10_storyboard-renderer-output` passed 11 files / 36 tests and `npm run build` passed; renderer summaries now expose canonical timeline identity/coverage while tasks 6.2–6.3 own full consumption.
- Task 6.2 preflight evidence: `npm test -- tests/10_storyboard-renderer-output` passed 11 files / 39 tests and `npm run build` passed; missing/stale/malformed timelines block while existing checks remain observable.
- Task 6.3 renderer evidence: canonical spoken spans now drive composition timing/cue identities, timeline caption bindings drive subtitle refs, and the renderer public/build checks passed; Section 7 still owns startup/operator surfaces.
- Task 7.1 contract evidence: shared narration-stage/action discriminants type-check; intentional backend RED records the route composition gap owned by tasks 7.2–7.3.
- Task 7.2 composition evidence: the exported pure stage composer passed 7 transition/invalidation/readiness scenarios and the build; task 7.3 owns route refresh wiring.
- Task 7.3 route/startup evidence: narration-stage contract, backend route, production provider startup tests (3 files / 15 tests) and `npm run build` passed; frontend and timeline runtime integration remain tasks 7.4–8.3.
- Tasks 7.4–7.5 operator-boundary evidence: the typed client and injected `POST /narration/timeline` route return unified mutation outcomes; component workflows passed forward audio → timing → exports → timeline progression, prerequisite gating, visible timestamps/invalidation, legacy recovery, and regeneration rollback. Real timeline startup construction remains owned by tasks 8.2–8.3.
- Task 8.2 real-route evidence: after explicit fresh script approval, `POST /api/projects/:projectId/narration/generate` completed through the default startup graph in 176.6 seconds with `kokoro-local`; six provider-promoted PCM WAVs retained portable Kokoro/media provenance and passed independent FFprobe verification. Task 8.3 still owns production alignment, exports, and timeline startup/sample reachability.
- Task 8.3 closure: default startup now injects production alignment, timing storage, pure editorial/media/timing/caption readers, timeline persistence/registration, and canonical timeline readiness into narration-stage composition. Normal timing → export → timeline routes completed for the sample in 6.7 seconds.
- Closure verification: `sample-production-timeline.test.ts` plus timing/alignment/formatter/export/input/persistence/command/stage tests passed 10 files / 24 tests; the sample has 6 timing segments, 85 synchronized cues, 12 scene spans, and a ready 208.96-second timeline. Setup/failure guidance remains in `docs/narration-runtime.md`, and the renderer/operator paths consume the same timeline authority.
- Final gate evidence: the focused cross-capability suite passed 59 files / 197 tests, the full suite passed 139 files / 379 tests, and `npm run build` passed. `REAMDE.md` and `docs/narration-runtime.md` document the production action sequence and the pinned, verifier-consistent runtime configuration.

## PIL-9: Active media registrations and stale state must remain coherent across pipeline capabilities

Status: Closed
Introduced by: production-narration-timeline
Needed by: Narration readiness, production timeline readiness, renderer preflight, and operator next-action state
Required closure:
- Supersede active export registrations and stale the production timeline after script, storyboard, audio, timing, or caption changes while preserving inspectable history.
- Ensure the manifest, narration stage, timeline, and renderer expose one consistent active state.
Verification:
- Regeneration/retiming integration tests and Path of Exile sample end-to-end reconciliation
- Phase 2 active-export evidence: `npm test -- tests/09_narration-subtitle-pipeline/subtitle-timing-export-readiness.test.ts` passed manifest unregistration with historical SRT/VTT files preserved; timeline/read-model reconciliation remains pending.
- Phase 3 timeline-state evidence: deterministic serialization, meaningful hashing, structural validation, and previous-valid metadata tests passed; task 5.6 still owns filesystem history, active registration, and invalidation.
- Phase 3 input-reader evidence: one layout-free model now carries approved editorial and current media/timing/caption identities into generation and future freshness checks.
- Phase 3 allocation evidence: measured section audio now deterministically owns spoken duration, storyboard seconds act only as positive relative weights, and pauses/transitions remain explicit spans; validation/persistence/downstream reconciliation remain pending.
- Phase 3 validation evidence: exact identity, order/overlap/gap, scene-section, audio, timing-hash, cue, and duration-tolerance checks now share one public semantic validator; active persistence and downstream reconciliation remain pending.
- Phase 3 persistence evidence: active/version writes are atomic, rejected candidates preserve prior active state with failed-attempt evidence, and bound-input invalidation unregisters active authority while retaining files/history and stale provenance; service/downstream reconciliation remain pending.
- Phase 3 service evidence: generation/read/validation/readiness now reconcile current identities with persisted/stale state through the exported command; Phase 4 renderer/operator/sample agreement remains pending.
- Phase 3 gate: `npm test` passed 133 files / 357 tests and `npm run build` passed; timeline persistence/readiness agree at the command boundary, while Phase 4 still owns renderer/operator/sample reconciliation.
- Task 6.1 renderer evidence: current timeline readiness supplies the renderer clock summary, and stale input diagnostics preserve timeline version/hash plus affected segment/audio identities.
- Task 6.2 renderer evidence: preflight now has explicit coverage for missing, malformed, and stale timeline states while retaining active subtitle and environment metadata.
- Task 6.3 reconciliation evidence: renderer validation/planning no longer treats storyboard absolute seconds or coarse narration readiness as separate clock/readiness authorities.
- Task 7.2 reconciliation evidence: one composer now derives operator next action and readiness from current segment media, timing, exports, and timeline state; route/sample reconciliation remains pending.
- Task 7.3 reconciliation evidence: preview/readiness and mutations now share refreshed stage state through the real narration service; frontend/sample timeline agreement remains pending.
- Tasks 7.4–7.5 frontend reconciliation evidence: the Narration/Subtitles tab now renders the returned stage/outcome authority directly, and component tests passed forward progression plus visible rollback to timing after segment regeneration. Sample/startup reconciliation remains pending in tasks 8.2–8.3.
- Task 8.2 sample reconciliation evidence: narration state and manifest now agree on six active `.wav` registrations at narration version 10; each is mono 24 kHz PCM with nonzero independently measured duration. A focused regression prevents narration persistence from overwriting provider-promoted media, while task 8.3 still owns timing/export/timeline reconciliation.
- Task 8.3 closure: active narration, speech timing, rich/SRT/VTT captions, timeline persistence, manifest registrations, narration-stage readiness, and renderer-facing canonical spans now share current identities. The sample timeline covers all 12 scenes and all 85 cues exactly once.
- Closure verification: final scene end, timeline total, and 208.96 seconds of measured audio plus 0 seconds of explicit non-speech duration agree within 0.01 seconds; focused reconciliation passed 10 files / 24 tests and `git diff --check`.

## PIL-10: Video-script output must provide structured storyboard-to-script linkage

Status: Closed
Introduced by: production-narration-timeline
Needed by: Canonical production timeline generation from newly authored and migrated editorial bundles
Required closure:
- Update `video-script` output schema/guidance and project import examples to emit stable `scriptSectionIds`.
- Validate a generated or migrated bundle through artifact validation and current storyboard approval.
Verification:
- Artifact schema tests plus successful Path of Exile sample migration/import/approval
- Phase 3 producer-contract evidence: `/home/miika/project-skills/.claude/skills/video-script/SKILL.md` and `REAMDE.md` now specify schema 2 structured links; the documented import example parsed and passed the public `validateArtifactSet` boundary.
- Phase 3 migration evidence: legacy schema-1 candidates return actionable linkage/reapproval guidance, remain preserved in failed-attempt history, and corrected schema-2 imports emit a new storyboard approval identity (`artifact-service-import.test.ts`).
- Phase 3 gate: the documented schema-2 import example passed `validateArtifactSet`, the canonical `video-script` skill contains structured-link guidance with no stale schema-1/prose-link rule, and task 8.1 remains the exact sample migration/approval owner.
- Task 8.1 closure: the Path of Exile sample was imported through `POST /api/projects/:projectId/artifacts/import` as schema/version 2/3 with all 12 scenes linked to stable script sections, then freshly approved through `POST /api/projects/:projectId/approvals` as storyboard version 3 by `production-narration-timeline-migration`.
- Closure verification: `npm test -- tests/13_production-narration-timeline/sample-project-migration.test.ts tests/13_production-narration-timeline/storyboard-script-linkage.test.ts tests/13_production-narration-timeline/storyboard-migration.test.ts tests/07_approval-workflow/approval-artifact-integration.test.ts` passed 3 files / 12 tests; active and `versions/v3.json` are byte-identical, and the active approval is bound to storyboard version 3.

## PIL-13: Canonical video-script output must emit structured scene visual requirements

Status: Closed
Introduced by: structured-visual-asset-materialization
Needed by: Newly authored editorial bundles after the storyboard schema advances
Required closure:
- Update the canonical `video-script` skill/output guidance and application-owned examples/fixtures to emit stable kind-specific visual requirements.
- Keep skill invocation and local-shell handoff explicitly owned by Issue 7 rather than silently implying they are wired here.
Verification:
- `/home/miika/project-skills/.claude/skills/video-script/SKILL.md` and `README.md` specify schema 3, stable kind-specific visual requirements, and prose-only creative direction while preserving Issue 7 as the invocation/handoff owner.
- `python3 /home/miika/.codex/skills/.system/skill-creator/scripts/quick_validate.py /home/miika/project-skills/.claude/skills/video-script` passed.
- `npm test -- tests/06_research-script-storyboard-artifacts/artifact-set-validation.test.ts` passed 1 file / 5 tests, including the application-owned schema-3 video-script bundle through `validateArtifactSet`; `npm run build` passed.

## PIL-12: Structured visual state must remain coherent across editorial, asset, workspace, and renderer boundaries

Status: Closed
Introduced by: structured-visual-asset-materialization
Needed by: Issue 6 completion and later render-package inputs
Required closure:
- Bind the active materialization ledger to current storyboard approval and exact registry/file identities.
- Register active/versioned state through the workspace, preserve previous valid state on failure, and make renderer readiness consume the same authority through public exports and a scriptable command.
- Verify the Path of Exile sample reloads with complete fulfillment and zero missing-media blockers.
Verification:
- Focused cross-capability and sample-project tests plus `npm run build` and `npm test`
- Phase 1 boundary evidence: schema-3 structured visual requirements, guided schema-2 diagnostics/proposals, atomic edit/import, and storyboard approval staleness passed `npm test -- tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/10_storyboard-renderer-output tests/12_surface-artifact-review-shell tests/13_production-narration-timeline tests/14_structured-visual-asset-materialization` (64 files, 209 tests), `npm test` (142 files, 397 tests), and `npm run build`; Phases 2–6 still own registry, materialization, renderer, producer, and sample closure.
- Phase 2 registry-boundary evidence: schema-2 frozen identity, intended usage, deterministic serialization/hash, registration/update commands, exports, and prior registry behavior passed `npm test -- tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization` (18 files, 47 tests) and `npm run build`; Phase 4 owns concrete inspection/intake wiring and later phases still own readiness, renderer, producer, and sample closure.
- Phase 2 migration evidence: public schema-1 inspection and injected upgrade preserve rights/approval metadata, report missing/unsafe files, reject invalid usages, and restore the prior registry/manifest on activation failure; the expanded focused suite passed 19 files/53 tests and `npm run build`.
- Phase 2 gate evidence: `npm test` passed 144 files/410 tests and `npm run build` passed; public-surface, dependency, configuration, and completion-level audits found no unrecorded obligation. The optional file-identity inspector remains a verified boundary with concrete inspection/intake owned by Phase 4.
- Phase 3 schema-boundary evidence: schema-1 visual-materialization contracts, exact storyboard/approval and scene/requirement identities, registered-asset and composition-generated fulfillment, unresolved/failed states, deterministic serialization/meaningful hashing, public paths, issue/recovery vocabulary, and root exports passed `npm test -- tests/14_structured-visual-asset-materialization/visual-materialization-schema.test.ts` (1 file, 9 tests) and `npm run build`; tasks 3.3–3.6 own readiness and persistence, with later phases retaining intake, renderer, and sample closure.
- Phase 3 readiness-boundary evidence: injected layout-free readers compose current storyboard/approval, registry, and file identities without consuming the production timeline; pure readiness detects exact binding/hash/coverage failures and keeps rights warnings non-blocking. The schema/readiness subset passed 2 files/21 tests and `npm run build`; tasks 3.5–3.6 still own persistence/service operations and later phases own concrete inspection, renderer, and sample reachability.
- Phase 3 persistence/service evidence: atomic active/version persistence, monotonic and idempotent saves, workspace registration rollback, failed-attempt preservation, external tamper detection/history recovery, state reads, composition declarations, unresolved/failure recording, and current-coverage validation passed the Phase 3 subset (4 files, 29 tests) and `npm run build`. Phase 4 is the exact owner for concrete file inspection/intake and cross-document activation; Phases 5–6 retain renderer and sample closure.
- Phase 3 gate evidence: after the public-surface sweep added mandated generator/service identity plus attribution, rights-warning, and assumption references, the focused materialization suite passed 4 files/30 tests, `npm test` passed 148 files/440 tests, `npm run build` passed, and `git diff --check` passed. Dependency/configuration audits found no external requirement or unrecorded blocker; Phase 4 remains the exact concrete intake/activation owner.
- Phase 4 media-store boundary evidence: canonical project/temporary-root containment, byte-signature image/video inspection, SHA-256 and byte-size identity, deterministic content-addressed project references, staged atomic promotion, existing-content reuse, and partial cleanup passed the focused store subset (1 file, 4 tests). Task 4.3 remains the exact coordinated registry/materialization activation owner.
- Phase 4 intake-coordination evidence: the public service validates complete next registry/materialization documents before activation, preserves exact intended usage and warning context, reuses identical meaningful state, assigns new identities to replacement bytes, rejects remote-only input, and rolls back newly promoted media on injected activation failure. The candidate suite passed 1 file/14 tests and `npm run build`; task 4.4 owns command exposure and Phase 6 owns real sample repository activation/reload.
- Phase 4 command-boundary evidence: the root-exported scriptable command dispatches candidate intake, state reads, composition declarations, unresolved/failure recording, and validation; it returns structured recovery results and strips private ledger/version/media storage references. The Phase 4 command/intake subset passed 2 files/22 tests and `npm run build`; Phase 6 owns real sample execution through the boundary.
- Phase 4 gate evidence: `npm test` passed 150 files/462 tests, `npm run build` passed, and `git diff --check` passed. Public-surface, dependency, configuration, and completion-level audits found no unrecorded obligation or design divergence; the injected activation repository remains boundary-only with Phase 6 as the exact real sample execution owner.
- Phase 5 renderer-readiness evidence: the injected public materialization reader replaces prose/evidence-prefix readiness, maps exact scene/requirement/asset/declaration and hash diagnostics plus non-legal rights warnings, derives required assets from current fulfillment, and keeps timeline validation clock-only. `npm test -- tests/10_storyboard-renderer-output` passed 11 files/47 tests and `npm run build` passed; task 5.3 owns exact plan identities and Phase 6 owns real sample reload closure.
- Phase 5 render-plan evidence: preflight exposes current ledger version/hash plus portable registered-asset and composition identities, while deterministic plan layers carry exact requirement, content/declaration hash, source-label, and attribution references on production-timeline-derived spans. The renderer suite passed 11 files/47 tests and `npm run build` passed; Phase 6 remains the real sample owner and the future render-package change consumes this boundary.
- Phase 5 integration evidence: real readiness derivation composed with public renderer preflight blocks missing legacy-ledger state, remote-only unresolved candidates, and footage placeholders; complete current asset/composition fulfillment has zero missing-media blockers. The integration file passed 4 tests and `npm run build` passed; Phase 6 still owns disk-backed sample activation/reload.
- Phase 5 gate evidence: `npm test` passed 151 files/473 tests, `npm run build` passed, and `git diff --check` passed. Public-surface, dependency-surface, external dependency/configuration, and completion-level audits found no unrecorded obligation or design divergence; Phase 6 owns real sample and producer closure while the named future render-package owner remains explicit.
- Phase 6 editorial-sample evidence: the production local dependency graph imported the Path of Exile bundle through `artifacts.importArtifactSet` as schema/version 3/4 with 12 stable `generated-graphic` requirements, producing bundle hash `sha256:c403488ed53057a4bf655cf25bf7e24aad0eda426de7f0f7e646614d8ed933ba`; `approvals.approve` recorded current research-brief, script, and storyboard approvals, with storyboard hash `sha256:04e490abf59a0db3f44d6fbd6ccca0a2e368b4555399f749bf343fe27c9735c7`. The focused migration/validator suite passed 3 files/10 tests, `npm run build` passed, and active/v4 bytes matched. Tasks 6.3–6.4 still own fulfillment and disk-reload renderer closure.
- Phase 6 materialization evidence: all 12 sample requirements were fulfilled through public `record-composition` command operations with explicit declaration identities and visible attribution, rights-warning, and assumption context. The active schema-1 ledger reached version 12/hash `sha256:ff1aed43097fe2587cf7a53aa3a7b658f1cfa8a8df18d01f6faa7303928522e0`; the command/service/sample suite passed 3 files/14 tests. Task 6.4 retains fresh disk-reload and renderer-preflight closure.
- Phase 6 disk-reload evidence: fresh application services reloaded the sample's empty schema-2 registry and schema-1 ledger, matched storyboard version 4/current approval `structured-visual-1`, derived 12/12 ready composition entries with 12 retained non-legal review warnings, and produced renderer preflight ready with zero required registered assets or missing-media blockers. The sample reload file passed 2 tests.
- Final closure evidence: public export and downstream fixture audits removed the final evidence-reference asset lookup; the focused gate passed 49 files/188 tests, the full suite passed 152 files/478 tests, `npm run build` passed, strict OpenSpec validation passed, and `git diff --check` passed. The sample ledger is current, complete, portable, and renderer-ready.

## PIL-11: Render-package lifecycle must consume canonical timeline and visual-materialization identities

Status: Closed
Introduced by: production-narration-timeline
Needed by: `render-package-handoff-lifecycle`
Required closure:
- Bind the render-package manifest and freshness checks to exact canonical timeline, narration/caption, visual-materialization, asset-registry, and storyboard-approval identities.
- Verify handoff import, approval, and renderer preflight all consume the same active package identity and preserve previous-valid state on stale or invalid successors.
Verification:
- End-to-end render-package lifecycle tests plus focused timeline, visual-materialization, handoff, approval, and renderer suites.
- Section 4 handoff evidence: `npm test -- tests/05_agent-skill-handoff tests/15_render-package-handoff-lifecycle` passed 28 files / 82 tests; package activation precedes handoff result publication, the result carries the exact activated identity, rejected successors preserve prior state, and injected publication failure restores the prior package/result while removing the uncommitted successor.
- Phase 3 approval/renderer evidence: `npm test` passed 172 files / 557 tests and `npm run build` passed after focused approval and renderer lifecycle coverage proved approval, freshness, preflight, command-invocation revalidation, immutable package execution, isolated retry, and previous-success preservation agree on one package version/hash.
- Task 7.2 closure evidence: `render-package-representative-lifecycle.test.ts` composes canonical handoff request/import, real member inspection and atomic persistence, explicit package approval, readiness/preflight, frozen-entrypoint start, isolated retry, upstream and member staleness, rejected successor preservation, and previous-valid recovery over one package version/hash. `npm test -- tests/05_agent-skill-handoff tests/07_approval-workflow tests/10_storyboard-renderer-output tests/14_structured-visual-asset-materialization tests/15_render-package-handoff-lifecycle` passed 70 files / 277 tests and `npm run build` passed.
- Phase 4 final evidence: the broad focused gate passed 114 files / 424 tests, the full suite passed 174 files / 561 tests, `npm run build` passed, and strict OpenSpec validation passed. Final source and ledger inspection confirmed the same active identity remains consumed across handoff, approval, readiness, and frozen renderer execution.

## PIL-15: Production render-package and renderer adapters must be wired into local startup

Status: Closed
Introduced by: render-package-handoff-lifecycle dependency-surface audit
Needed by: `complete-local-render-runtime`
Required closure:
- Construct production package readers, approval adapters, file/member inspectors, renderer tool checks, attempt storage, execution, inspection, promotion, and registration dependencies under local startup.
- Persist asynchronous attempt state and logs across backend restarts, reconcile interrupted work safely, and preserve previous successful output.
- Resolve the repository-pinned HyperFrames runtime and check Chrome/browser, FFmpeg, FFprobe, and disk prerequisites with actionable path/version/setup diagnostics.
- Prove the default local shell exposes real preflight and Start-render reachability and that temporary output contains video and audio streams with expected duration before promotion.
Verification:
- Tasks 5.3, 5.4, and 7.2 of `complete-local-render-runtime`: default-startup backend integration, opt-in real local smoke, restart-recovery flow, focused/full tests, build, and strict OpenSpec validation.
- Phase 2 boundary evidence: `npm test -- tests/17_complete-local-render-runtime/production-render-tool-adapters.test.ts tests/17_complete-local-render-runtime/node-render-execution-adapters.test.ts tests/17_complete-local-render-runtime/ffprobe-render-output-inspector.test.ts tests/17_complete-local-render-runtime/production-render-output-promoter.test.ts` passed 4 files / 19 tests; the complete `npm test` gate passed 187 files / 602 tests and `npm run build` passed. Repository-pinned tool diagnostics, isolated process/workspace ownership, stream/duration integrity, and failure-safe promotion are verified boundaries; default startup consumption remained Tasks 5.1–5.3.
- Phase 3 graceful-unavailability evidence: `renderer-package-start.test.ts` and the full 557-test gate proved missing package runtime boundaries return actionable `missing-render-package` diagnostics and cannot fall back to composition authoring; `renderer-package-preflight.test.ts` retained actionable HyperFrames/browser/FFmpeg/FFprobe/disk diagnostics.
- `complete-local-render-runtime` Tasks 5.1–5.3 evidence: the public runtime factory composes every production boundary, default startup constructs it, explicit `renderer: null` remains typed unavailable, and Fastify injection proved ready preflight, prompt queued Start, durable succeeded status/log reads, and HTTP 200 actionable missing-HyperFrames state.
- `complete-local-render-runtime` Task 5.4 real-tool evidence: `npm run test:render-smoke` passed 1 file / 1 test using repository-pinned HyperFrames v0.7.26, its managed Chrome, FFmpeg, and FFprobe. A disposable one-second technical render passed video/audio/duration inspection and cleaned up under `/tmp`.
- `complete-local-render-runtime` Task 7.2 closure evidence: the disposable foreign-owner restart flow passed 1/1; `npm test -- tests/08_local-frontend-backend-shell tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime` passed 41 files / 180 tests; full `npm test` passed 191 files / 612 tests with the opt-in smoke skipped by default; `npm run build`, strict `openspec validate complete-local-render-runtime --type change --strict --no-interactive`, and `git diff --check` passed. README-linked setup documentation is current. PIL-15 is Closed.

## PIL-16: Operator render-package request, import, preview, and approval reachability needs a confirmed owner

Status: Closed
Introduced by: render-package-handoff-lifecycle dependency-surface audit
Needed by: Ownership split recorded in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Decide which named future change owns creating a render-package handoff request, surfacing rerun/import recovery, previewing the exact package, and recording package approval from the operator workflow.
- Cite the ownership decision in the issue/roadmap and split producer-skill, local-runtime, and UI responsibilities rather than assuming one candidate owns all three.
- Until ownership is decided, keep the scriptable package and handoff entrypoints documented and avoid UI states that imply the workflow is reachable.
Verification:
- Task 7.3 records the user-approved split: Issue 8/`video-render-package` owns authoring; Issues 11–13/`complete-local-render-runtime` own startup and execution adapters; Issue 14/`surface-production-workflow-and-quality` owns operator request/import/recovery, preview, package approval UI, and quality surfaces.
- `npm test -- tests/08_local-frontend-backend-shell/server.test.ts tests/15_render-package-handoff-lifecycle/render-package-command.test.ts tests/15_render-package-handoff-lifecycle/renderer-package-start.test.ts` passed 3 files / 15 tests. The scriptable package boundary remains reachable, and the local shell/service expose honest `renderer-unavailable`/`missing-render-package` states rather than implying operator reachability.
- Task 8.2 final audit: the issue plan retains the named producer/runtime/operator split, while the 7-file / 41-test command/export/unavailable-path audit confirms scriptable reachability and honest operator-shell unavailability.


## PIL-14: Repo-versioned producer skill must author the canonical render-package contract

Status: Closed
Introduced by: render-package-handoff-lifecycle dependency-surface audit; reopened by surface-production-workflow-and-quality dependency audit
Needed by: `surface-production-workflow-and-quality` quality-review package extension
Required closure:
- Extend the canonical package/public read contract with deterministic caption placement regions, representative review timestamps, scene/visual-requirement roles, expected evidence members, and attribution identities required by quality assessment.
- Update the repo-versioned `video-render-package` producer references, finalizer, and eval fixtures to emit the extension without editing approved upstream artifacts or promoting final output.
- Preserve legacy package technical-render compatibility with explicit quality-regeneration guidance, deterministic finalization, byte-identical reruns, meaningful successor versioning, member closure, and previous-valid preservation.
Verification:
- `surface-production-workflow-and-quality` Tasks 1.3–1.4, 5.2, 7.1–7.3, and 7.5: package/producer contract tests, finalizer/eval fixtures, representative lifecycle/sample evidence, strict validation, and final dependency/public-surface audit.
- Prior Issue 8 closure evidence: `.codex/skills/video-render-package/SKILL.md`, progressive contract/recovery/evaluation references, four producer eval cases, and `scripts/finalize-manifest.ts` implemented the original stable contract.
- Prior `tests/16_video-render-package-skill/finalize-manifest.test.ts` evidence passed initial creation, public-schema validity, byte-for-byte idempotency, meaningful successor versioning, undeclared-content rejection, and previous-valid preservation; skill validation, build, and the focused 31-test package/finalizer gate also passed.
- `surface-production-workflow-and-quality` Task 7.1 boundary evidence: a root-public `representative-sample-profile.v1` validator binds the dedicated 24.8-second Path of Exile sample to exact package upstream, three required scene/visual roles, deterministic review timestamps, frozen member bytes, approval, and attribution. `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 30 files / 122 tests with a clean build and diff check. PIL-14 remains In progress for the production-authored sample package, command/real-media proof, and final producer/public-surface audit in Tasks 7.2–7.5.
- Final closure evidence: sealed representative package v8 finalized idempotently after clean HyperFrames lint/validate/inspect and reviewed snapshots; producer/finalizer and package suites passed in the 211-test focused gate.
## PIL-18: Technical renders need explicit review-candidate and publish-candidate quality gates

Status: Closed
Introduced by: complete-local-render-runtime dependency-surface and scope audit
Needed by: `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Add immutable, exact-input-bound quality reports with black/frozen-frame, caption coverage/safe-area/reading-speed, loudness/peak, resolution/FPS, traceability, attribution, representative-frame, policy, and tool-version evidence.
- Preserve technical outputs after failed assessment, create `review-candidate` only after current automated gates pass, and create `publish-candidate` only after an exact-hash-bound human checklist and warning disposition.
- Surface current/stale classification and full recovery evidence through scriptable, backend, and frontend boundaries without making a legal judgment about rights-sensitive media.
Verification:
- `surface-production-workflow-and-quality` Tasks 1.1–4.5, 5.4–5.6, 6.3–6.5, and 7.3–7.5: deterministic domain/adapter tests, durable report and decision restart tests, route/UI evidence, representative sample, documentation, and final integration audit.
- `surface-production-workflow-and-quality` Tasks 2.1–2.2 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 7 files / 42 tests. The root-public project-local repository now proves isolated assessment/report persistence, monotonic state, immutable deterministic report versions, active-pointer-last publication failure preservation, append-only diagnostics/review history, restart reads, and sanitized corruption recovery; service/runtime ownership remains Tasks 2.3–2.5 and 5.3.
- `surface-production-workflow-and-quality` Task 2.3 boundary evidence: the focused quality/build/diff gate passed 8 files / 44 tests. A root-public decorator now revalidates exact output bytes/attempt, package/approval, upstream, policy, and attribution identities immediately before assessment creation and report publication, returns typed stale/blocked results, and preserves the previous active report; lifecycle scheduling remains Task 2.4 and startup composition remains Task 5.3.
- `surface-production-workflow-and-quality` Task 2.4 boundary evidence: the focused quality/build/diff gate passed 9 files / 47 tests. The root-public injected service now durably queues before returning, suppresses duplicate active work, runs analyzers through a deterministic scheduler, records success/failure diagnostics, publishes only through the exact-input guard, and reconciles unowned queued/running work as interrupted after restart; default runtime construction remains Task 5.3.
- `surface-production-workflow-and-quality` Task 2.5 boundary evidence: the focused quality/build/diff gate passed 10 files / 52 tests. The root-public scriptable command delegates start/read/baseline/review operations without exposing private paths, while consolidated service evidence covers successful and blocking reports, analyzer failure, concurrent identity change, duplicate start, restart recovery, prior-report preservation, missing projects, and malformed assessment input.
- `surface-production-workflow-and-quality` Phase 1 gate: `npm test && npm run build && git diff --check` passed 201 test files / 665 tests with 1 opt-in real-render smoke skipped; build and diff check were clean. The completed-phase dependency audit found no declared blocker, and the external-configuration audit found no newly introduced env var, credential, binary, port, provider, or feature flag. PIL-18 remains In progress because Phase 2 owns analyzer/frame/human evidence and Phase 3 owns runtime reachability.
- `surface-production-workflow-and-quality` Task 3.3 boundary evidence: the focused quality gate passed 13 files / 70 tests with a clean TypeScript build and diff check. After explicit user approval, the v1 policy and design/spec artifacts now freeze normalized 5% caption safe-area insets. The structured analyzer measures exact cue coverage, reading speed, and declared layout with cue/scene findings, and returns blocking `unverifiable-caption-layout` when placement evidence is absent; runtime input composition remains Task 5.3.
- `surface-production-workflow-and-quality` Task 3.4 boundary evidence: the focused quality gate passed 14 files / 72 tests with a clean TypeScript build and diff check. The injected traceability analyzer now cross-checks immutable package members, materialization hashes, and registry assets; returns exact attribution evidence; blocks missing/mismatched links; and retains rights-sensitive metadata as non-blocking reviewer warnings without legal conclusions. Report aggregation and production input composition remain Tasks 3.5 and 5.3.
- `surface-production-workflow-and-quality` Task 3.5 boundary evidence: the focused quality gate passed 15 files / 74 tests with a clean TypeScript build and diff check. A composed analyzer now emits all 12 versioned policy checks, persists effective thresholds and exact attribution through report assembly, retains non-blocking rights warnings, and produces blocking policy findings without advancing candidacy. Representative-frame promotion and runtime composition remain Tasks 4.4 and 5.3.
- `surface-production-workflow-and-quality` Phase 2 gate: `npm test && npm run build && git diff --check` passed 212 test files / 704 tests with 1 opt-in real-render smoke skipped. Root-public deterministic frame extraction/persistence, semantic baseline comparison and lineage, exact-current human decisions, and restart-safe strongest-current classification are verified. PIL-18 remains In progress because Tasks 5.4–6.5 own backend/frontend reachability and honest operator presentation.
- `surface-production-workflow-and-quality` Task 5.2 boundary evidence: the 22-file / 96-test focused gate and build passed with exact-output assessment, baseline, and publish-review delegation through the root-public facade. Route/UI reachability remains Tasks 5.4–6.5, so PIL-18 stays In progress.
- `surface-production-workflow-and-quality` Task 5.3 runtime evidence: default startup now constructs the project-local quality repository, exact-input guard, production FFmpeg/FFprobe/caption/traceability/frame/policy analyzers, scheduler, service, and facade injection. The combined 24-file / 99-test gate and build passed; PIL-18 stays In progress for route/UI reachability.
- `surface-production-workflow-and-quality` Task 5.4 route evidence: the 26-file / 115-test route/client gate and build passed with exact assessment, frame, baseline, and review identities plus typed safe diagnostics. PIL-18 stays In progress for frontend presentation and lifecycle smoke.
- `surface-production-workflow-and-quality` Task 5.5 integration evidence: the 26-file / 113-test route/runtime gate passed stale identity, failed-import preservation, partial readable evidence, sanitized private failures, optional dependency, and root startup cases. PIL-18 stays In progress for the full backend lifecycle and frontend workflow.
- `surface-production-workflow-and-quality` Task 5.6 lifecycle evidence: the 27-file / 114-test public backend lifecycle gate proved review-candidate follows assessment/evidence and publish-candidate follows only accepted baseline-bound review; rejection preserves evidence and returns regeneration recovery. PIL-18 stays In progress for honest frontend presentation and final audit.
- `surface-production-workflow-and-quality` Task 6.5 smoke evidence: the 32-file / 150-test frontend/backend gate and clean build prove honest classification/recovery presentation on the composed operator path, production render delegation, terminal polling cleanup, private transport-detail hiding, and prior technical-output preservation after failed quality analysis. PIL-18 remains In progress for representative sample proof, documentation, and final audit in Tasks 7.3–7.5.
- `complete-local-render-runtime` Task 6.4 UI evidence: the Section 6 gate passed 5 files / 43 tests with a clean TypeScript build and diff check. Successful media is labeled `Successful technical renders`; failed retry history preserves the previous success; no publish-candidate wording or quality controls are exposed. Task 7.1 documentation and Task 7.3's final audit remain before deferral.
- `complete-local-render-runtime` Task 7.1 documentation evidence: the README-linked local runtime guide calls the video/audio/duration smoke technical integrity only and explicitly leaves representative review, caption safe-area/readability, loudness, attribution, perceptual checks, and publish-candidate thresholds to Issue 14 / `surface-production-workflow-and-quality`. Task 7.3 retains the final audit before deferral.
- `complete-local-render-runtime` Task 7.3 deferral evidence: the 10-file / 42-test public/startup/route/UI audit passed after the full 612-test gate. UI and docs consistently label outputs and smoke evidence as technical renders, expose no publish-candidate quality controls, and name Issue 14 / `surface-production-workflow-and-quality` as owner. PIL-18 is Deferred.
- Final closure evidence: the real 24.8-second sample passed all automated checks and representative-frame review-candidate assessment; focused/full gates passed 211/742 tests with clean build and strict OpenSpec validation.
## PIL-19: Quality analyzers must have actionable local-tool capability checks and setup documentation

Status: Closed
Introduced by: surface-production-workflow-and-quality external dependency and configuration audit
Needed by: Fresh local environments assessing technical renders
Required closure:
- Reuse the supported local FFmpeg and FFprobe process boundaries and detect the exact probe, blackdetect, freezedetect, EBU R128/loudness, and frame-extraction capabilities required by the v1 quality policy.
- Return typed actionable first-use/setup/compatibility guidance for missing binaries, filters, unsupported output, timeouts, or parse failures without silent fallback or raw process errors.
- Document clean-machine prerequisites, supported tool metadata, policy thresholds, and the opt-in representative sample command in a README-linked guide; no new credential, environment variable, provider, or hosted service is introduced.
Verification:
- `surface-production-workflow-and-quality` Tasks 3.1–3.6, 5.3–5.5, 7.3–7.5: adapter/parser tests, default-startup construction, route error mapping, clean-machine documentation inspection, opt-in sample, and final external-config audit.
- `surface-production-workflow-and-quality` Task 3.1 boundary evidence: the focused quality gate passed 11 files / 61 tests with a clean TypeScript build and diff check. Root-public parsers now normalize captured FFprobe stream/duration/resolution/FPS metadata and FFmpeg blackdetect, freezedetect, and EBU R128 variations without partial parse success; production invocation, timeout/cancellation, capability recovery, startup, and documentation remain Tasks 3.2, 3.6, 5.3–5.5, and 7.4–7.5.
- `surface-production-workflow-and-quality` Task 3.2 boundary evidence: the focused quality gate passed 12 files / 67 tests with a clean TypeScript build and diff check. The root-public production analyzer uses a shell-free bounded process executor, enforces timeout/cancellation, captures ordered logs, records detected FFmpeg/FFprobe/filter metadata, and returns sanitized actionable missing-binary/filter/parse failures. Default startup composition and discoverable clean-machine setup remain Tasks 5.3 and 7.4, so PIL-19 stays Open.
- `surface-production-workflow-and-quality` Task 3.6 boundary evidence: the focused quality gate passed 16 files / 77 tests with a clean TypeScript build and diff check. Production media, caption, traceability, and policy analyzers now compose behind the existing FFmpeg/FFprobe diagnostics; clean-machine missing-tool cases return exact install/PATH guidance before input reads or execution. The external-configuration audit found no new env var, credential, provider, or silent fallback. Default startup reachability and discoverable setup documentation remain Tasks 5.3 and 7.4, so PIL-19 stays Open.
- `surface-production-workflow-and-quality` Phase 2 gate: the 212-file / 704-test full gate and build passed after bounded FFmpeg representative-frame extraction proved actionable missing/failure guidance and guaranteed temporary cleanup. The phase introduced no env var, credential, port, provider, feature flag, or hosted service. PIL-19 remains Open because Task 5.3 owns default startup construction and Task 7.4 owns discoverable clean-machine setup documentation.
- `surface-production-workflow-and-quality` Task 5.1 verification stabilization: repeated parallel-suite failures showed the process boundary could publish a successful exit before both captured streams had ended. It now waits for stdout and stderr completion after process close; the focused 22-file / 94-test suite passed twice consecutively while timeout/cancellation tests remained green. PIL-19 stays Open for startup construction and discoverable setup documentation.
- `surface-production-workflow-and-quality` Task 5.3 runtime evidence: default startup constructs production quality readers and analyzers from existing renderer FFmpeg/FFprobe checks and bounded process/file boundaries, with typed focused-shell absence and no new env var, credential, port, provider, or hosted dependency. PIL-19 stays Open solely for Task 7.4 setup documentation and the final external-config audit.
- `surface-production-workflow-and-quality` Phase 3 external-configuration audit: the operator frontend introduces no env var, credential, provider, port, feature flag, hosted service, or new binary; it consumes typed backend resources and browser-native data/image APIs. Missing production workflow dependencies remain actionable typed unavailable state. PIL-19 stays Open for Tasks 7.4–7.5 because discoverable FFmpeg/FFprobe setup and the final external-config audit are still required.
- Final closure evidence: production FFmpeg/FFprobe/filter behavior is actionable, the real local gate passed, and README-linked `docs/production-workflow-quality.md` documents clean-machine tools, checks, and recovery with no undocumented credential/provider/hosted dependency.
## PIL-20: Representative sample must exercise the public production workflow reproducibly

Status: Closed
Introduced by: surface-production-workflow-and-quality dependency-surface and acceptance audit
Needed by: Issue 14 acceptance through `surface-production-workflow-and-quality`
Required closure:
- Pin a 20–30 second Path of Exile sample profile with 2–3 required scene roles, exact current upstream/package/member/asset identities, traceable attribution, and explicit representative-frame timestamps/baseline lineage.
- Expose the sample through a root command and the local frontend using the same handoff, package, approval, renderer, quality, and review boundaries as ordinary projects rather than a parallel demo renderer.
- Keep real media generation opt-in, persist generated evidence as project artifacts, and fail with typed prerequisite/drift guidance when tools, inputs, assets, or baselines are missing or changed.
Verification:
- `surface-production-workflow-and-quality` Tasks 5.6, 6.5, and 7.1–7.5: public-boundary lifecycle tests, frontend smoke, deterministic sample-contract gate, opt-in real render/assessment, documentation, and final dependency/public-surface audit.
- `surface-production-workflow-and-quality` Task 5.4 boundary evidence: the sample endpoint is reachable but explicitly returns `representative-sample-unavailable` until Phase 4 supplies the production orchestrator, preserving honest graceful behavior without a parallel demo path.
- `surface-production-workflow-and-quality` Task 5.6 boundary evidence: deterministic backend lifecycle coverage exercises the same public handoff/package/approval/render/quality/evidence/review facade and routes reserved for the representative sample. PIL-20 remains Open for the pinned Path of Exile contract and opt-in real media proof in Section 7.
- `surface-production-workflow-and-quality` Task 6.5 boundary evidence: the frontend smoke proves ordinary projects consume production render/quality routes with safe recovery and cleanup, and the deterministic backend lifecycle covers the public sequence intended for sample reuse. The sample endpoint remains explicitly unavailable rather than using a parallel demo path; PIL-20 remains Open for Section 7's pinned Path of Exile profile, root command, and opt-in real artifacts.
- `surface-production-workflow-and-quality` Task 7.1 boundary evidence: after an approved design clarification, `Projects/path-of-exile-2-representative-sample/` preserves the existing 208.96-second project and pins a separate 24.8-second profile with kinetic typography, generated timeline/diagram, and exact approved project-authored frozen SVG attribution. Public RED failed 1 file / 7 tests before implementation; GREEN plus project-file coverage passed 1 file / 8 tests, and the focused gate passed 30 files / 122 tests with build/diff clean. The project reports `sample-package-inputs-pending` rather than false readiness, so PIL-20 remains Open for Task 7.2 production orchestration and Task 7.3 real artifacts.
- `surface-production-workflow-and-quality` Task 7.2 boundary/runtime-entry evidence: public RED failed 1 file / 2 tests before a sample command existed; GREEN proves exact request/import/approval/render/output/assessment identity sequencing and prerequisite short-circuiting through `ProductionWorkflowService`. The root `npm run sample:production -- --maximum-polls 1` command reached default local startup and returned typed `production-timeline-missing` at `package-request` without mutation or false success. The focused gate passed 31 files / 124 tests with build/diff clean. PIL-20 remains Open because Task 7.3 owns current sample upstream/package materialization and opt-in real MP4/report/frame proof.
- Final closure evidence: sealed sample v8 passed `npm run test:sample:production` through default startup with MP4 audio/video, 13 passing checks, three representative frames, readable captions, checklist availability, and exact attribution; frontend profile and root command use the normal public workflow.

## PIL-17: Operator render-package lifecycle must be reachable through the local shell

Status: Closed
Introduced by: complete-local-render-runtime dependency-surface audit; reopened by `fix-render-package-handoff-selection` proposal audit
Needed by: `fix-render-package-handoff-selection`
Required closure:
- Preserve the previously verified request/import/rerun/preview/approval path while adding collision-safe task creation and validated project-scoped render-package handoff discovery.
- Wire the collection and exact selected task through default startup, production aggregate, typed route/client contracts, URL-backed frontend navigation, and every status/import/rerun refresh.
- Display structured domain-invalid import outcomes and exact-task recovery without losing selection, creating an implicit replacement request, or discarding prior package/render/quality evidence.
Verification:
- Prior `surface-production-workflow-and-quality` Tasks 5.1–5.6, 6.1–6.5, and 7.5 evidence established startup/facade/route integration, frontend workflow reachability, command reachability, partial-state preservation, and final public-surface gates.
- Task 5.1 passed `npm test -- tests/18_surface-production-workflow-and-quality` twice at 22 files / 94 tests plus build/diff gates, proving independent aggregate siblings and sanitized subread failures.
- Task 5.2 passed the 22-file / 96-test focused gate and build, proving exact package request/status/import/rerun, approval, render, assessment, baseline, and review delegation with typed optional-dependency absence.
- Task 5.3 passed 24 files / 99 tests plus build/diff gates, proving default startup constructs the package handoff/package/renderer/quality/facade graph and exact-task status round trips.
- Tasks 5.4–5.6 passed route/client and lifecycle gates through 27 files / 114 tests, covering exact identities, failed-import prior-state preservation, partial readable siblings, safe diagnostics, optional dependencies, and durable review history.
- The corrective request-builder gate passed 3 files / 10 tests plus build after the backend began deriving the canonical current-project request instead of React reconstructing paths or schemas.
- Task 6.5 passed 32 files / 150 tests plus build/diff gates, proving production render delegation, typed quality failure with prior-output preservation, safe diagnostics, and terminal polling cleanup.
- The original final closure passed the 211-test focused gate and 742-test full gate for default startup, typed routes/client, and Render-tab request/import/rerun/preview/exact-approval controls; this record was reopened because those gates did not cover durable task discovery, restart collision safety, or selection restoration.
- `fix-render-package-handoff-selection` Phase 1 task 1.3 passed `npm test -- tests/05_agent-skill-handoff tests/19_fix-render-package-handoff-selection` at 16 files / 25 tests plus `npm run build`, proving restart-local retry, concurrent exclusive reservation, bounded exhaustion, and existing task byte preservation through the public service/startup boundaries.
- Phase 1 gate passed `npm test` at 225 files / 746 tests with 2 opt-in real-environment smokes skipped, `npm run build`, and `git diff --check`.
- Phase 2 focused gate passed `npm test -- tests/05_agent-skill-handoff tests/19_fix-render-package-handoff-selection` at 17 files / 28 tests plus `npm run build` and `git diff --check`, proving restart discovery, render-package filtering, deterministic ordering, non-creating missing-project reads, safe partial diagnostics, and command reachability through the public handoff boundary.
- Phase 2 gate passed `npm test` at 226 files / 749 tests with 2 opt-in real-environment smokes skipped, `npm run build`, and `git diff --check`.
- Phase 3 passed 4 focused facade/route/client/startup files / 19 tests, then 227 files / 755 tests with 2 opt-in real-environment smokes skipped, plus `npm run build` and `git diff --check`, proving aggregate/API/default-startup reachability.
- Phase 4 passed 4 focused app-state/navigation/package-workflow/shell files / 37 tests, then 229 files / 763 tests with 2 opt-in real-environment smokes skipped, plus `npm run build` and `git diff --check`, proving project-scoped URL restoration, explicit/recommended selection, project switching, and exact Render/Outputs reads without implicit request creation.
- Phase 5 focused handoff/production coverage passed 54 files / 173 tests with one opt-in real-local smoke skipped. The restart HTTP and mounted-App smokes prove durable discovery, explicit reopening of an earlier task beside a newer failed task, persistent structured mutation recovery, successful same-task retry, prior evidence preservation, and no replacement-request side effect.
- Final gate: `npm test` passed 231 files / 767 tests with 2 opt-in real-environment smokes skipped; `npm run build` and `git diff --check` passed. Whole-change startup, route/client, command/export, URL/UI, dependency, configuration, and public-surface audits were clean.

## PIL-21: Discovered render outputs must be safely reachable through the local backend and Outputs UI

Status: Closed
Introduced by: `improve-render-outputs-workflow` proposal integration audit
Needed by: `improve-render-outputs-workflow`
Required closure:
- Construct and inject an output-delivery adapter that resolves server-discovered output/caption identities, canonicalizes them beneath the selected project, and rejects unknown, stale, unsupported, traversal, symlink-escape, and cross-project access.
- Register typed `GET`/`HEAD` media and download routes with MP4 range handling, safe MIME/disposition metadata, and no absolute-path disclosure.
- Wire identity URLs through the frontend client into the Outputs player, caption tracks, download control, and copy-project-relative-path feedback.
Verification:
- Focused containment/range route tests, frontend Outputs tests, browser MP4 metadata/caption/download smoke, build/typecheck, and final integration audit.
- `improve-render-outputs-workflow` Tasks 2.1–2.2 boundary evidence: public RED failed 1 file / 9 tests because the root-public delivery factory was absent; GREEN and the focused renderer-discovery gate passed 4 files / 25 tests with `npm run build` and `git diff --check` clean. The exported service resolves exact discovered attempt/output identities, validates MP4/VTT/SRT as contained canonical regular files, hides absolute paths behind a stream closure, and rejects missing, unsupported, traversal, symlink-escape, stale, and cross-project access.
- `improve-render-outputs-workflow` Task 2.3 runtime evidence: public RED failed 1 file / 14 tests with absent routes/startup delivery; GREEN passed the 7-file / 44-test output, renderer, route, and startup gate with `npm run build` and `git diff --check`. Default local startup constructs the delivery adapter and reaches registered typed `GET`/`HEAD` media/download routes with full/range behavior and safe typed failures.
- `improve-render-outputs-workflow` Task 2.4 passed the client/Fastify contract smoke at 1 file / 3 tests and the Phase 2 focused gate at 8 files / 47 tests with build/diff clean, proving exact identity URL construction reaches the registered route.
- `improve-render-outputs-workflow` Phase 2 gate passed 235 files / 805 tests with 2 opt-in real-environment smokes skipped, `npm run build`, and `git diff --check`.
- `improve-render-outputs-workflow` Task 5.3 passed 3 files / 21 tests with build/diff clean, proving the mounted Outputs surface consumes typed MP4/VTT/download URLs and artifact-scoped copy feedback.
- Closure evidence: `npm run test:e2e` passed 2 Google Chrome scenarios. The real browser loaded MP4 metadata from the selected identity URL, fetched VTT captions, and received a non-empty `video/mp4` attachment response. Combined with default-startup and Fastify containment/range evidence, every required route/UI path is implemented, reachable, verified, configuration-safe, and dependency-complete.

## PIL-22: Decision-specific quality review and authoritative assessment refresh must align across service and shell

Status: Closed
Introduced by: `improve-render-outputs-workflow` proposal integration audit
Needed by: `improve-render-outputs-workflow`
Required closure:
- Keep accepted, rejected, and request-changes prerequisite contracts aligned across the quality service, production facade, routes, DTO/client validation, and Render controls while preserving exact-identity concurrency checks.
- Make assessment completion await authoritative exact-assessment/report reconciliation through immediate and delayed publication without hiding prior readable evidence or leaving stale evidence marked current.
- Preserve startup reachability, partial availability, immutable decision history, and honest candidate classification through focused and browser-level workflows.
Verification:
- Quality decision matrix tests, production workflow route/client tests, immediate/delayed assessment frontend tests, Playwright review-outcome smoke, build/typecheck, and final integration audit.
- Phase 1 passed the 5-file / 26-test decision/service/contract/route gate and the 232-file / 777-test full gate with build/diff clean.
- Tasks 3.3–3.4 passed 8 files / 54 tests with build/diff clean, proving exact-assessment bounded reconciliation, prior-evidence preservation, and typed delayed-publication recovery.
- Task 4.4 passed the 10-file / 63-test service/contract/route/package/quality/identity frontend gate with build/diff clean, proving decision-specific prerequisites and typed submissions.
- Phase 3 passed 237 files / 833 tests with 2 opt-in real-environment smokes skipped, `npm run build`, and `git diff --check`.
- Closure evidence: `npm run test:e2e` passed 2 Google Chrome scenarios. The mounted browser switched exact handoffs, applied a delayed authoritative report before pending cleared without manual refresh, preserved terminal render presentation, and submitted rejected, request-changes, and accepted outcomes through the typed client. Combined with the service/route/startup and partial-availability evidence, every required runtime path is implemented, reachable, verified, configuration-safe, and dependency-complete.

## PIL-23: Open Design must produce and retain the frontend visual source of truth

Status: Closed
Introduced by: redesign-guided-frontend-workflow
Needed by: `redesign-guided-frontend-workflow`
Required closure:
- Verify the Open Design MCP daemon exposes an available generation agent plus the required design and browser-validation capabilities, and fail with an actionable connect/install instruction if the development dependency is unavailable.
- Create and review the representative design artifacts before production frontend translation, resolving material hierarchy, responsive, accessibility, and overflow findings in Open Design.
- Record the Open Design project ID, artifact entry path, retrieval instructions, and development-time setup prerequisite in `openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md` while keeping Open Design out of runtime dependencies.
Verification:
- Open Design runs `cc90c40c-4d99-4256-ab06-7fdc87e0d116`, `6152845e-5cd9-402b-8ce9-40561871005b`, `f22b48d6-6256-4193-90c1-883f6757188b`, and `5ff2f21e-04c9-473b-9e5d-e4c54e17fa09` succeeded.
- Explicit MCP `get_artifact` retrieval for project `video-creator-guided-frontend` and entry `video-creator-prototype.html` returned the complete local bundle without truncation.
- Browser validation passed at 1440x900 and 390x844 with all representative views/states exercised and `scrollWidth === clientWidth` after focused accessibility and overflow fixes.
- `openspec/changes/redesign-guided-frontend-workflow/open-design-handoff.md` records the development prerequisite, project identity, artifact entry, retrieval procedure, and evidence; `package.json` and lockfile inspection found no Open Design runtime dependency.

## PIL-24: Canonical workflow projection must drive every project dashboard and resume route

Status: Closed
Introduced by: `repair-workflow-progression-and-source-curation` proposal integration audit
Needed by: `repair-workflow-progression-and-source-curation`
Required closure:
- Compose canonical shell stage badges, readiness, and resume selection from source, artifact, approval, narration, render/output, and relevant manifest evidence.
- Wire the same projection through default startup and project list/open/select/resume/readiness routes without raw manifest-key coincidence or empty dashboard readiness.
- Reconcile frontend dashboard state after progression-changing mutations while preserving explicit inspection navigation.
Verification:
- Projection unit tests, default-service route/restart integration test, frontend reconciliation tests, TypeScript build, and full test suite.
- Section 1 boundary evidence (2026-10-10): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 7 files / 81 tests, including 31 projection scenarios; `npm run build` and `git diff --check` passed. Tasks 2.2–2.4 own route/default-startup wiring; tasks 5.1–5.3 own frontend reconciliation and persisted workflow proof. Runtime closure remains In progress.
- Section 2 route/default-startup evidence (2026-10-10): the same focused command passed 8 files / 90 tests, including 9 persisted default-service route scenarios. Project list/open/select/resume/readiness agree after source approval/import/ordered approvals and dependency-graph restart. Partial failures preserve earlier stages and direct renderer status retains failed/active attempts. `npm run build` and `git diff --check` passed. Tasks 2.2–2.4 are runtime-capability complete; tasks 5.1–5.3 remain the exact frontend reconciliation and combined-regression owner, so this record stays In progress.
- Phase 1 gate (2026-10-10): the focused command passed 8 files / 92 tests after preserving stale package/review values inside blocked resources. `npm test` passed 249 files / 906 tests with 2 opt-in smokes skipped; `npm run build` and `git diff --check` passed. Public/startup, declared-blocker, dependency/configuration, and project/local/archive-link audits passed. No new configuration or dependency obligation. PIL-24 remains In progress for the exact Phase 3 owner above; PIL-25/26 remain Open for Phase 2 recovery surfaces.
- Phase 2 gate (2026-10-11): `npm test -- --maxWorkers=2` outside sandbox passed 255 files / 919 tests, 2 opt-in tests skipped; `npm run build` and `git diff --check` passed. Phase-owned recovery routes/client/UI and persistence checks are verified. Public/startup, declared-blocker, external configuration, and relevant index/local/archive-link audits passed. Phase 3 tasks 5.1–5.3 remain the exact full-dashboard reconciliation and combined-regression owner; this record remains In progress.


- Phase 3 batch 5.1–5.2 (2026-10-11): focused change/source/artifact/approval/shell checks passed 52 files / 214 tests including 20 dashboard reconciliation/navigation scenarios. App now consumes the canonical dashboard after mutations and preserves explicit inspection and exact domain approval identity. Task 5.3 owns combined default-service persisted proof; final gates remain 5.4, so this record stays In progress.
- Final closure (2026-10-11): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 53 files / 215 tests. Unrestricted `npm test -- --maxWorkers=2` passed 257 files / 940 tests with 2 opt-in tests skipped; final `npm run build` and `git diff --check` passed. `workflow-reconciliation.frontend.test.tsx` verifies complete dashboard updates, import/current-approval advancement, exact domain metadata, inspection/project guards, and partial-read recovery. `persisted-workflow-integration.test.ts` proves default registration/client reachability, provider-source removal and capture exclusion, reapproval, import/restart, two flag resolutions, ordered editorial approvals, and narration audio/timing/export/timeline-to-Render restart progression in a cleaned disposable workspace. All six closure checklist items passed: implemented, reachable, verified, configuration-safe, dependency-complete, current verification. No new external requirement or unfinished wiring obligation.

## PIL-25: Pending-source curation must be reachable through the default Sources workflow

Status: Closed
Introduced by: `repair-workflow-progression-and-source-curation` proposal integration audit
Needed by: `repair-workflow-progression-and-source-curation`
Required closure:
- Preserve the source service's non-destructive removal semantics for pending and captured records and ensure removed candidates are excluded from capture/readiness.
- Expose removal for every active source row through the existing default-startup route/client/React path, not only issue cards.
- Refresh source approval currency and projected workflow state after removal.
Verification:
- Source-service pending-removal tests, backend route/client tests, Sources-tab tests, persisted reload/capture integration test, and full test suite.

- Section 3 evidence (2026-10-11): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 28 files / 123 tests; `npm run build` and `git diff --check` passed. Source removal is idempotent, audit/captured evidence and siblings are retained, UI exposes every active row with pending-state protection, and real API client/default-service routes preserve removal across restart and exclude it from capture. No new configuration requirements. In progress remains solely for Phase 3 tasks 5.1–5.3: full dashboard reconciliation and combined persisted recovery proof.
- Phase 2 gate (2026-10-11): `npm test -- --maxWorkers=2` outside sandbox passed 255 files / 919 tests, 2 opt-in tests skipped; `npm run build` and `git diff --check` passed. Phase-owned recovery routes/client/UI and persistence checks are verified. Public/startup, declared-blocker, external configuration, and relevant index/local/archive-link audits passed. Phase 3 tasks 5.1–5.3 remain the exact full-dashboard reconciliation and combined-regression owner; this record remains In progress.


- Phase 3 batch 5.1–5.2 (2026-10-11): focused change/source/artifact/approval/shell checks passed 52 files / 214 tests including 20 dashboard reconciliation/navigation scenarios. App now consumes the canonical dashboard after mutations and preserves explicit inspection and exact domain approval identity. Task 5.3 owns combined default-service persisted proof; final gates remain 5.4, so this record stays In progress.
- Final closure (2026-10-11): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 53 files / 215 tests. Unrestricted `npm test -- --maxWorkers=2` passed 257 files / 940 tests with 2 opt-in tests skipped; final `npm run build` and `git diff --check` passed. `workflow-reconciliation.frontend.test.tsx` verifies complete dashboard updates, import/current-approval advancement, exact domain metadata, inspection/project guards, and partial-read recovery. `persisted-workflow-integration.test.ts` proves default registration/client reachability, provider-source removal and capture exclusion, reapproval, import/restart, two flag resolutions, ordered editorial approvals, and narration audio/timing/export/timeline-to-Render restart progression in a cleaned disposable workspace. All six closure checklist items passed: implemented, reachable, verified, configuration-safe, dependency-complete, current verification. No new external requirement or unfinished wiring obligation.

## PIL-26: Review-flag resolution must be reachable through artifact routes and editorial tabs

Status: Closed
Introduced by: `repair-workflow-progression-and-source-curation` proposal integration audit
Needed by: `repair-workflow-progression-and-source-curation`
Required closure:
- Adapt stage-relevant review flags into the typed artifact shell read model.
- Register a typed route/client operation that delegates note-bearing resolution to the versioned artifact service edit path.
- Surface resolution controls and resulting readiness/approval/progression changes in the editorial tabs under default startup.
Verification:
- Artifact-summary tests, route/client tests, editorial-tab tests, real-service resolution/reload integration test, TypeScript build, and full test suite.

- Section 4 evidence (2026-10-11): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 51 files / 194 tests; `npm run build` and `git diff --check` passed. Flag DTO/route/client/UI is reachable under existing startup injection. Default-service resolution/restart tests verify bundle version/hash and notes/timestamp persistence, refreshed approval metadata, other-blocker preservation, and final-blocker eligibility. UI covers all review tabs, pending state, failed-operation note preservation, and source-grounding guidance. Missing service returns actionable 501; no new configuration dependency. In progress remains solely for Phase 3 tasks 5.1–5.3: full dashboard reconciliation and the combined persisted recovery proof.
- Phase 2 gate (2026-10-11): `npm test -- --maxWorkers=2` outside sandbox passed 255 files / 919 tests, 2 opt-in tests skipped; `npm run build` and `git diff --check` passed. Phase-owned recovery routes/client/UI and persistence checks are verified. Public/startup, declared-blocker, external configuration, and relevant index/local/archive-link audits passed. Phase 3 tasks 5.1–5.3 remain the exact full-dashboard reconciliation and combined-regression owner; this record remains In progress.

- Phase 3 batch 5.1–5.2 (2026-10-11): focused change/source/artifact/approval/shell checks passed 52 files / 214 tests including 20 dashboard reconciliation/navigation scenarios. App now consumes the canonical dashboard after mutations and preserves explicit inspection and exact domain approval identity. Task 5.3 owns combined default-service persisted proof; final gates remain 5.4, so this record stays In progress.
- Final closure (2026-10-11): `npm test -- tests/22_repair-workflow-progression-and-source-curation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/08_local-frontend-backend-shell tests/12_surface-artifact-review-shell` passed 53 files / 215 tests. Unrestricted `npm test -- --maxWorkers=2` passed 257 files / 940 tests with 2 opt-in tests skipped; final `npm run build` and `git diff --check` passed. `workflow-reconciliation.frontend.test.tsx` verifies complete dashboard updates, import/current-approval advancement, exact domain metadata, inspection/project guards, and partial-read recovery. `persisted-workflow-integration.test.ts` proves default registration/client reachability, provider-source removal and capture exclusion, reapproval, import/restart, two flag resolutions, ordered editorial approvals, and narration audio/timing/export/timeline-to-Render restart progression in a cleaned disposable workspace. All six closure checklist items passed: implemented, reachable, verified, configuration-safe, dependency-complete, current verification. No new external requirement or unfinished wiring obligation.
