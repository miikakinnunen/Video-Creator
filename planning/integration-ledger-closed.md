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
Introduced by: render-package-handoff-lifecycle dependency-surface audit
Needed by: `video-render-package` skill from Issue 8 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Implement the repo-versioned skill against the stable `video-render-package.v1` request/manifest/member contract without editing approved upstream artifacts or promoting final render output.
- Validate deterministic manifest finalization, byte-identical reruns, meaningful successor versioning, containment/member closure, and previous-valid preservation.
- Keep package activation, approval, final rendering, and output promotion application-owned.
Verification:
- Issue 8 resolution evidence records `.codex/skills/video-render-package/SKILL.md`, progressive contract/recovery/evaluation references, four producer eval cases, and `scripts/finalize-manifest.ts` as the implemented repo-versioned producer.
- `tests/16_video-render-package-skill/finalize-manifest.test.ts` passed initial creation, public-schema validity, byte-for-byte idempotency, meaningful successor versioning, undeclared-content rejection, and previous-valid preservation.
- Skill validation, `npm run build`, and the focused 31-test request/manifest/hash/member/representative-lifecycle/finalizer gate passed during Issue 8 delivery.
