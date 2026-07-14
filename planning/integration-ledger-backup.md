# Integration Ledger

Tracks cross-change runtime wiring, external dependencies, configuration,
adapters, and reachability obligations. OpenSpec changes should link their
local integration closure ledgers to relevant records here.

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

## PIL-6: Agent handoff local-shell workflow remains intentionally unwired

Status: Deferred
Introduced by: surface-artifact-review-shell apply clarification
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject `AgentSkillHandoffService`, expose task creation/discovery/status/result-import operations, and connect them to the canonical research/script/storyboard artifact-set request.
- Preserve manual JSON import and a readable empty handoff collection until that future change owns the end-to-end workflow.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the current manual workflow returns `handoffs: []` without a transport failure or false pending state.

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

## PIL-11: Agent-authored render packages must consume the canonical production timeline

Status: Deferred
Introduced by: production-narration-timeline
Needed by: Future `render-package-handoff-lifecycle` change and repo-versioned `video-render-package` skill in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Consume the canonical timeline, current narration/caption artifacts, and the current visual-materialization ledger in a frozen versioned HyperFrames render package.
- Keep typed renderer/package-unavailable behavior and the documented manual boundary until the named change and skill are implemented.
Verification:
- `tests/08_local-frontend-backend-shell/server.test.ts` verifies HTTP 503 with typed `renderer-unavailable` payload when renderer/package dependencies are absent; the future change owns render-package import/preflight integration coverage.

## PIL-12: Structured visual state must remain coherent across editorial, asset, workspace, and renderer boundaries

Status: In progress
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

## PIL-13: Canonical video-script output must emit structured scene visual requirements

Status: Open
Introduced by: structured-visual-asset-materialization
Needed by: Newly authored editorial bundles after the storyboard schema advances
Required closure:
- Update the canonical `video-script` skill/output guidance and application-owned examples/fixtures to emit stable kind-specific visual requirements.
- Keep skill invocation and local-shell handoff explicitly owned by Issue 7 rather than silently implying they are wired here.
Verification:
- Canonical skill contract audit and a documented bundle passing the public artifact validator
