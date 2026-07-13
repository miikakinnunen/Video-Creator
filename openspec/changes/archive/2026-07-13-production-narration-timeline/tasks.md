<!-- PHASE-PLAN sections=8 tasks=42 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Prove and wire playable local narration (Sections 1–2 · heavy · 12 tasks)
  · Section 1: Verify and Document the Local Media Runtime (5 tasks, medium)
  · Section 2: Production TTS Provider and Playable Audio Contract (7 tasks, heavy)

Phase 2 — Build production speech timing and captions (Section 3 · heavy · 6 tasks)
  · Section 3: Speech Timing, Caption Formatting, and Export Supersession (6 tasks, heavy)

Phase 3 — Reconcile editorial inputs into one clock (Sections 4–5 · heavy · 11 tasks)
  · Section 4: Structured Storyboard-to-Script Linkage (4 tasks, medium)
  · Section 5: Versioned Canonical Production Timeline (7 tasks, heavy)

Phase 4 — Expose, consume, and verify the timeline (Sections 6–8 · medium · 13 tasks)
  · Section 6: Renderer Consumption of the Canonical Timeline (3 tasks, medium)
  · Section 7: Narration Stage Read Model and Operator Feedback (5 tasks, medium)
  · Section 8: Sample Migration and End-to-End Verification (5 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Strong contract dependency but a clean gate; timing work must not begin until playable-audio generation and inspection are proven.
- Phase 2 → Phase 3: Moderate cohesion; current timing/cue identities form a stable handoff into editorial linkage and canonical timeline allocation.
- Phase 3 → Phase 4: Weak-to-moderate cohesion; the timeline public interface is complete before renderer, shell, sample migration, and end-to-end consumers are wired.

Why not an even split:
- The external-runtime spike and three heavy domain families are dependency gates, while renderer/UI wiring and verification consume those decisions and belong together despite having more individual tasks.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Local Kokoro and alignment prerequisites must fail actionably and be reproducibly documented

Status: Closed
Project row: PIL-7
Source: External dependency and configuration audit
Needed by: —
Required closure:
- Pin and verify Python packages/models, voice, alignment engine, cache, and FFprobe requirements.
- Add startup/first-use validation with actionable setup-document pointers and no raw subprocess leakage or silent mock fallback.
Verification:
- `npm run verify:narration-runtime` reported `usable`; startup factory tests and default startup smoke passed.
- Real Kokoro worker plus concrete FFprobe adapter produced and verified disposable WAV audio; clean-machine setup/recovery is documented in `docs/narration-runtime.md`.

#### ICL-2: Production narration, timing, timeline, renderer-reader, routes, and UI must be reachable from local startup

Status: Closed
Project row: PIL-8
Source: Runtime wiring audit
Needed by: —
Required closure:
- Construct production adapters/services and inject them through the local startup graph.
- Expose timeline and unified narration-stage operations through public entrypoints, Fastify contracts, API client, and operator UI.
Verification:
- Startup dependency audit, command/route smoke tests, frontend workflow test, `npm run build`, and `npm test`
- Phase 2 public timing boundary tests passed; startup, routes, commands, and UI remain pending in later phases.
- Phase 3 timeline-boundary export smoke and `npm run build` passed; task 5.7 owns command reachability and Phase 4 owns startup/routes/UI.
- Phase 3 input-reader tests passed for exact identity composition and deterministic blockers without upstream layout exposure.
- Phase 3 command integration tests passed generate/read/validate/readiness through the exported package entrypoint; Phase 4 still owns startup/routes/UI.
- Phase 3 gate passed `npm test` (133 files / 357 tests) and `npm run build`; public-surface and dependency/config audits found no unowned Phase 3 runtime dependency.
- Task 6.1 renderer boundary tests passed canonical timeline identity/coverage summaries and stale-input diagnostics; tasks 6.2–6.3 still own complete preflight/planning consumption.
- Task 6.2 renderer preflight tests passed missing/stale/malformed timeline blocking while retaining current asset, subtitle, warning, and tool behavior.
- Task 6.3 composition tests passed canonical spoken-span/cue timing despite divergent storyboard seconds; preflight now derives subtitle bindings from the timeline instead of coarse narration readiness.
- Task 7.1 shared narration-stage discriminants compile; backend preview/mutation contract tests are meaningfully RED for tasks 7.2–7.3 because legacy routes omit stage/outcome payloads.
- Task 7.2 pure narration-stage composition tests passed audio/timing/export/timeline next-action transitions, measured duration, invalidation, readiness, legacy recovery, and last-success metadata.
- Task 7.3 real narration service/startup exposes `readStage`; preview/readiness and successful/blocked mutation routes return refreshed stage state and typed outcomes, with legacy fallback for deliberately partial test adapters.
- Tasks 7.4–7.5 expose unified stage/outcome DTOs through the typed client and injected timeline route; component workflows passed forward progression, prerequisite gating, visible timestamps/invalidation, legacy guidance, and segment-regeneration rollback. Tasks 8.2–8.3 still own real timeline startup/sample reachability.
- Task 8.2 real-route evidence: the default startup graph generated six sample segments through `POST /narration/generate` with real `kokoro-local` in 176.6 seconds; persisted provider/media provenance and all manifest-registered PCM WAVs passed FFprobe. The bounded real runtime spike remains opt-in in `scripts/narration_runtime_spike.py`, outside Vitest's default `tests/**/*.test.*` suite. Task 8.3 still owns alignment/export/timeline reachability.
- Task 8.3 closure: startup injects real alignment/timing plus pure current-input readers, timeline persistence/registration, and timeline readiness; normal timing → export → timeline routes completed for the sample in 6.7 seconds. Focused reconciliation passed 10 files / 24 tests with 6 timing segments, 85 cues, 12 scene spans, and a ready 208.96-second canonical clock.
- Final gate evidence: focused provider/artifact/narration/timeline/renderer/shell/UI verification passed 59 files / 197 tests; the full suite passed 139 files / 379 tests and `npm run build` passed. Operator setup/action/invalidation/recovery guidance is current in `REAMDE.md` and `docs/narration-runtime.md`.

#### ICL-3: Active media registrations and stale state must agree across narration, workspace, timeline, and renderer

Status: Closed
Project row: PIL-9
Source: Cross-capability invalidation audit
Needed by: —
Required closure:
- Supersede active export registrations and stale the production timeline after every bound input change while preserving inspectable history.
- Prove narration stage, manifest, timeline readiness, and renderer preflight report the same current state.
Verification:
- Regeneration/retiming integration tests and Path of Exile sample end-to-end reconciliation
- Phase 2 retiming integration test passed active subtitle manifest cleanup while preserving historical files; timeline and sample reconciliation remain pending.
- Phase 3 timeline-state serialization/hash/validation tests passed; task 5.6 still owns filesystem history, registration, and invalidation.
- Phase 3 input-reader tests passed for the shared editorial/media/timing/caption identity model used by generation and freshness checks.
- Phase 3 allocation tests passed for measured-audio authority, positive relative weights, stable cumulative rounding, explicit non-speech spans, and typed blockers.
- Phase 3 semantic validation tests passed for exact input identities, synchronized coverage, overlap/gap detection, and final duration tolerance.
- Phase 3 persistence tests passed for atomic active/version writes, failed-candidate preservation, manifest unregistration, and retained stale provenance.
- Phase 3 timeline service/command tests passed ready/missing/stale reconciliation; Phase 4 still owns renderer/operator/sample agreement.
- Phase 3 gate passed `npm test` (133 files / 357 tests) and `npm run build`; command-level timeline state is verified while Phase 4 owns renderer/operator/sample reconciliation.
- Task 6.1 renderer tests passed canonical timeline clock/readiness consumption with affected input identities preserved in blocking diagnostics.
- Task 6.2 preflight tests passed consistent canonical timeline blocking without regressing active subtitle/tool reporting.
- Task 6.3 renderer planning tests passed canonical scene/cue span consumption and removed storyboard seconds/coarse narration readiness as independent authorities.
- Tasks 7.4–7.5 frontend tests passed one stage/outcome authority across audio, timing, exports, timeline progression, and downstream rollback; sample/startup agreement remains pending.
- Task 8.2 sample reconciliation evidence: narration state version 10 and the manifest agree on six active `.wav` artifacts; a production regression test proves provider-promoted media cannot be overwritten by metadata persistence, and FFprobe confirmed mono 24 kHz PCM with nonzero measured duration for every segment. Task 8.3 owns downstream timing/export/timeline agreement.
- Task 8.3 closure: narration, timing, rich/SRT/VTT exports, manifest registrations, narration-stage readiness, renderer input, and timeline persistence agree on current identities. All 85 cues are covered exactly once, and final end/audio-plus-explicit-non-speech/timeline total agree at 208.96 seconds within 0.01 seconds.

#### ICL-4: Video-script output must provide structured storyboard-to-script linkage

Status: Closed
Project row: PIL-10
Source: External artifact handoff audit
Needed by: —
Required closure:
- Update the `video-script` output schema/guidance and project import examples for `scriptSectionIds`.
- Validate a generated or migrated sample bundle through the normal artifact path and fresh storyboard approval.
Verification:
- Artifact schema tests plus successful Path of Exile sample migration/import/approval
- Phase 3 producer-contract evidence: the canonical `video-script` skill and `REAMDE.md` specify schema 2 structured links; the documented import example parsed and passed the public `validateArtifactSet` boundary.
- Phase 3 migration evidence: schema-1 candidates return actionable linkage/reapproval guidance, remain preserved in failed-attempt history, and corrected schema-2 imports emit a new storyboard approval identity.
- Phase 3 gate revalidated the documented schema-2 import and canonical `video-script` structured-link guidance; task 8.1 remains the exact sample migration/approval owner.
- Task 8.1 closure: the normal backend import route persisted the Path of Exile sample as schema/version 2/3 with complete stable `scriptSectionIds`, and the normal approval route recorded fresh storyboard-version-3 approval by `production-narration-timeline-migration`.
- Closure verification: the focused sample/linkage/approval command passed 3 files / 12 tests; active and versioned artifacts are byte-identical and the approval is current for the migrated storyboard.

#### ICL-5: Agent-authored render package consumption remains owned by the later render-package change

Status: Deferred
Project row: PIL-11
Source: Downstream capability audit
Needed by: Future `agent-render-package-handoff` change grouping issues 6 and 8–10 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Consume the canonical production timeline, current narration/caption artifacts, and registered assets in a frozen versioned agent-authored HyperFrames package.
- Preserve the current typed renderer/package-unavailable behavior until that change is implemented.
Verification:
- `tests/08_local-frontend-backend-shell/server.test.ts` verifies HTTP 503 with typed `renderer-unavailable` payload when renderer/package dependencies are absent; the future change owns render-package import/preflight integration coverage.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Verify and Document the Local Media Runtime

- [x] 1.1 Add a bounded Kokoro/alignment spike harness that emits a versioned JSON result and uses a disposable output directory.
- [x] 1.2 Install and pin a supported Python, `kokoro-onnx`, model, English voice, alignment/transcription engine, and model in the documented local environment; record cache paths without adding machine-absolute paths to project artifacts.
- [x] 1.3 Generate one fixed English WAV, inspect its audio stream and nonzero duration with FFprobe, and record cold-start time, peak-memory observation, voice/speed result, and supported-platform assumptions.
- [x] 1.4 Add an offline runtime verification command and setup documentation covering packages, models, cache, voice, FFprobe, optional language tooling, and clean-machine recovery.
- [x] 1.5 Gate production adapter work on the spike result; if Kokoro or alignment cannot satisfy the design boundary, amend the design and tasks before continuing.

## 2. Production TTS Provider and Playable Audio Contract

- [x] 2.1 Add failing provider registry/configuration tests for `kokoro-local`, development-only `mock-tts`, read-only `local-tts` alias migration, production default selection, and machine-local settings redaction.
- [x] 2.2 Rename the deterministic adapter and fixtures to `mock-tts`, preserve legacy metadata reads, and prove mock/legacy results never satisfy renderable narration readiness.
- [x] 2.3 Define the versioned TypeScript/Python JSON process protocol, injectable executor, cancellation/timeout behavior, safe stderr mapping, and temporary-output containment tests.
- [x] 2.4 Implement the project-owned Kokoro worker and `KokoroTtsProviderAdapter` using the pinned runtime, configured voice/speed/model, and atomic temporary output flow.
- [x] 2.5 Add the media inspector boundary and FFprobe adapter that verifies readable audio, path containment, container, codec, sample rate, channel count, byte size, and measured nonzero duration before promotion.
- [x] 2.6 Version narration segment/provider metadata and implement v1 `.local-tts.json` migration into preserved, inspectable `legacy-metadata-audio` recovery state.
- [x] 2.7 Wire production provider validation/factory/startup dependencies with actionable issue codes and setup-document pointers for every missing Python, package, model, voice, language, and FFprobe prerequisite.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 320 tests passing · build clean · branch: production-narration-timeline
**Build check:** `npm run build`
**Test directory:** tests/13_production-narration-timeline/

**Decisions carried forward:**
- `runtime/narration/runtime-manifest.json`: CPython 3.12.13, `kokoro-onnx` 0.5.0, Kokoro v1.0 int8, `af_heart` at speed 1.0, and `faster-whisper` 1.2.1 tiny.en revision `0d3d19a32d3338f10357c0889762bd8d64bbdeba` are the pinned baseline.
- `src/providers/provider-registry.ts`: TTS registration order is `kokoro-local`, `mock-tts`, then read-only `local-tts`; renderability values are `production-audio`, `development-metadata`, `legacy-metadata`, and `not-applicable`.
- `src/narration/narration-process.ts`: worker protocol schema 1 uses `synthesize` and `align`, requires request-ID echo, and accepts only output contained in its per-run disposable directory.
- `src/narration/index.ts`: narration state schema is 2; media kinds are `verified-audio`, `mock-metadata`, and `legacy-metadata-audio`; mock/legacy media requires `regenerate-production-audio` recovery.
- `src/backend/start.ts`: the normal local startup graph constructs the offline verifier, Kokoro adapter, concrete FFprobe inspector/promotion boundary, and production provider factory; it never falls back from `kokoro-local` to mock output.

**Patterns established:**
- External process lifecycle is injected behind typed JSON boundaries; raw worker/FFprobe stderr never crosses the public result contract.
- Generated audio stays under a disposable directory until independent FFprobe validation, then promotion uses a same-filesystem partial file and atomic rename.
- Machine paths remain in local configuration/startup only; persisted provenance uses provider/model/voice/version identities and portable cache templates.

**Design divergence (if any):**
- None. The bounded spike resolved the open model/voice/alignment pins without changing the approved subprocess or readiness design.

**Focused checks for next phase:**
- `npm test -- tests/13_production-narration-timeline/narration-process-protocol.test.ts`
- `npm test -- tests/13_production-narration-timeline/mock-legacy-narration-readiness.test.ts tests/13_production-narration-timeline/narration-v1-migration.test.ts`
- `npm test -- tests/09_narration-subtitle-pipeline`

**Next phase covers:** Section 3 — Speech Timing, Caption Formatting, and Export Supersession
**Integration closure status:** project ledger 6 Closed / 1 Open / 2 In progress / 2 Deferred; change ledger 1 Closed / 1 Open / 2 In progress / 1 Deferred. High-risk carried work: PIL-8/ICL-2 and PIL-9/ICL-3 remain In progress for timing/timeline/runtime surfaces. PIL-10/ICL-4 remains Open for Phase 3 structured linkage. PIL-11/ICL-5 remains Deferred to `agent-render-package-handoff`.
**Resume:** Clear context → `/opsx:apply production-narration-timeline`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Speech Timing, Caption Formatting, and Export Supersession

- [x] 3.1 Define versioned speech phrase/word timing, confidence/provenance, formatted cue, input-audio-hash, validation, serialization, and hashing contracts with malformed/stale fixture coverage.
- [x] 3.2 Implement the injectable alignment/transcription process adapter using the pinned runtime and map divergence, confidence, subprocess, and model failures into typed recovery issues.
- [x] 3.3 Implement production timing generation from verified audio and prove missing, mock, legacy, or changed audio blocks or stales timing by segment identity.
- [x] 3.4 Implement the pure deterministic caption formatter with punctuation-aware line breaking, character/line limits, reading-speed bounds, cue-duration bounds, non-overlap, and safe-gap tests.
- [x] 3.5 Generate rich timing JSON, SRT, and VTT from the same cue identities and add cross-format equality and final-audio-bound tests.
- [x] 3.6 Implement active export supersession and manifest registration cleanup so retiming/regeneration preserves historical files but never advertises stale exports as current.

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Section 3 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 333 tests passing · build clean · branch: production-narration-timeline
**Build check:** `npm run build`
**Test directory:** tests/13_production-narration-timeline/

**Decisions carried forward:**
- `src/narration/index.ts`: production speech timing schema is `1`; timing provenance values are `provider-native`, `transcribed`, `forced-aligned`, and `estimated`; `SpeechTimingFile` intentionally excludes formatted cues.
- `src/narration/speech-timing.ts`: meaningful timing hashes exclude only `createdAt` and `updatedAt`; current segment audio hashes are supplied to validation for `stale-audio` detection.
- `src/narration/speech-alignment-adapter.ts`: alignment dependencies are injected; confidence below the configured floor, normalized lexical divergence, subprocess failure, model failure, and malformed response return typed safe recovery.
- `src/narration/production-speech-timing-service.ts`: generation accepts only `verified-audio`, hashes current audio through an injected boundary, and persists timing through an injected store; startup/store adapters remain carried by ICL-2.
- `src/narration/caption-formatter.ts`: formatted cues derive from word timing under explicit line, reading-speed, duration, non-overlap, and safe-gap limits.
- `src/narration/subtitle-export-bundle.ts`: rich JSON, SRT, and VTT serialize one cue list; WebVTT retains `cueId`, and final measured audio bounds every cue.
- `src/workspace/workspace-service.ts`: `unregisterArtifacts` removes active manifest references without deleting historical files.

**Patterns established:**
- Machine-local audio/model paths cross only injected process/hash boundaries; persisted timing retains portable artifact, model, hash, confidence, and provenance identities.
- Source speech timing and formatted presentation cues remain separate authorities.
- Audio regeneration and retiming clear active cue/export authority and unregister superseded manifest records while preserving files for inspection.

**Design divergence (if any):**
- None. The phase-gate sweep removed an interim embedded-cue field so the final public contract matches the approved timing/caption separation.

**Focused checks for next phase:**
- `npm test -- tests/13_production-narration-timeline/speech-timing-contract.test.ts tests/13_production-narration-timeline/production-speech-timing-service.test.ts`
- `npm test -- tests/13_production-narration-timeline/caption-formatter.test.ts tests/13_production-narration-timeline/subtitle-export-bundle.test.ts`
- `npm test -- tests/09_narration-subtitle-pipeline/subtitle-timing-export-readiness.test.ts`

**Next phase covers:** Sections 4–5 — Structured Storyboard-to-Script Linkage and Versioned Canonical Production Timeline
**Integration closure status:** project ledger 6 Closed / 1 Open / 2 In progress / 2 Deferred; change ledger 1 Closed / 1 Open / 2 In progress / 1 Deferred. PIL-8/ICL-2 and PIL-9/ICL-3 remain In progress for startup/timeline/operator reconciliation. PIL-10/ICL-4 is Open and is directly owned by Phase 3 structured linkage. PIL-11/ICL-5 remains Deferred to `agent-render-package-handoff`.
**Resume:** Clear context → `/opsx:apply production-narration-timeline`
<!-- END-PHASE-HANDOFF:2 -->

## 4. Structured Storyboard-to-Script Linkage

- [x] 4.1 Add `scriptSectionIds` and deterministic normalized narration comparison to storyboard models, validators, serialization, edit paths, fixtures, and public artifact contracts.
- [x] 4.2 Add validation tests for complete ordered coverage, unknown/duplicate/missing links, prose-only links, and narration that materially diverges from the linked approved script.
- [x] 4.3 Update the `video-script` artifact schema/guidance and sample import documentation to emit structured section links without recreating its editorial generation behavior in the application.
- [x] 4.4 Implement legacy storyboard migration guidance that preserves the artifact for review and requires explicit edits plus fresh storyboard approval before timeline generation.

## 5. Versioned Canonical Production Timeline

- [x] 5.1 Add `src/timeline/` public contracts for input identities, spoken/pause/transition spans, scene/script/segment/audio/cue links, readiness summaries, issue codes, and artifact paths.
- [x] 5.2 Implement deterministic timeline serialization, meaningful-content hashing, schema validation, previous-valid preservation, version history, and malformed-input fixtures.
- [x] 5.3 Implement reader boundaries for current approved script/storyboard, verified narration audio, production speech timing, and formatted captions without exposing upstream file layouts.
- [x] 5.4 Implement deterministic scene-span allocation from measured section audio and positive storyboard timing weights, with explicit pause/transition spans and stable rounding behavior.
- [x] 5.5 Implement coverage and tolerance validation for ordering, overlaps, explained gaps, scene/script/audio/cue coverage, input hashes, and final duration agreement.
- [x] 5.6 Persist/register the active timeline and prior versions, preserve the previous valid timeline on failure, and stale it after any bound script, storyboard, audio, timing, or caption change.
- [x] 5.7 Expose generate/read/validate/readiness operations through timeline exports and a scriptable command entrypoint with fake-driven integration tests.

<!-- PHASE-HANDOFF:3 -->
### ↳ Phase 3 Handoff — Sections 4–5 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 357 tests passing · build clean · branch: production-narration-timeline
**Build check:** `npm run build`
**Test directory:** tests/13_production-narration-timeline/

**Decisions carried forward:**
- `src/artifacts/index.ts`: editorial artifact schema is `2`; every `StoryboardScene` has ordered `scriptSectionIds`, and legacy recovery is `add-script-section-links-and-reapprove-storyboard`.
- `src/artifacts/artifact-set.ts`: structured coverage follows non-empty script-section order; repeated section links are allowed only across consecutive scenes; narration comparison uses deterministic Unicode/case/punctuation/whitespace normalization.
- `src/timeline/index.ts`: production timeline schema is `1`; active/history/failure/stale paths are `artifacts/production-timeline/active.json`, `versions/`, `failed-attempts/`, and `stale.json`; span kinds are `spoken`, `pause`, and `transition`.
- `src/timeline/timeline-input-reader.ts`: timeline inputs carry exact script/storyboard approvals plus narration/timing/caption identities; narration segments expose `scriptSectionId` explicitly rather than relying on `segmentId` formatting.
- `src/timeline/timeline-allocation.ts`: measured narration duration is authoritative; storyboard `startSeconds`/`endSeconds` supply positive relative weights only; cumulative rounding preserves stable totals and pause/transition spans remain explicit.
- `src/timeline/timeline-state.ts`: meaningful timeline hashes exclude `createdAt`, `updatedAt`, active version metadata, and version history while retaining all input identities, spans, links, and coverage.
- `src/timeline/timeline-persistence.ts`: valid saves atomically version/register active timelines; rejected candidates preserve prior active state; invalidation unregisters active authority but retains history and typed stale provenance.
- `src/entrypoint/timeline-command.ts`: exported commands are `generate`, `read`, `validate`, and `readiness`; Phase 4 owns backend startup/routes/UI and renderer consumption.

**Patterns established:**
- Cross-capability readers return layout-free domain values plus exact portable identities; storage paths and workspace construction stay behind injected adapters.
- Timeline generation is reader → allocation → semantic validation → persistence; callers receive typed blocked/stale results instead of partial active artifacts.
- Boundary-complete services may carry PIL-8/ICL-2 and PIL-9/ICL-3 only because Phase 4 tasks 6.1–7.5 and 8.2–8.3 explicitly own runtime and downstream reconciliation.

**Approved contract sketches used by later phases:**
- `ProductionTimelineFile` and `ProductionTimelineReadinessResult` in `src/timeline/index.ts` are the renderer/backend/shared-contract authority.
- `ProductionTimelineService` in `src/timeline/production-timeline-service.ts` exposes generate/read/validate/readiness over injected input and persistence boundaries.
- `runTimelineCommand` in `src/entrypoint/timeline-command.ts` is the verified scriptable reachability surface; route and UI adapters should delegate to the same service semantics.

**Design divergence (if any):**
- None. Structured editorial linkage, measured-audio clock authority, proportional scene allocation, explicit non-speech spans, exact input hashes, retained history, and stale active-registration removal match the approved design.

**Focused checks for next phase:**
- `npm test -- tests/13_production-narration-timeline/timeline-command-integration.test.ts tests/13_production-narration-timeline/timeline-coverage-validation.test.ts`
- `npm test -- tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts tests/10_storyboard-renderer-output/renderer-preflight.test.ts`
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx`

**Next phase covers:** Sections 6–8 — Renderer Consumption, Narration Stage Operator Feedback, and Sample End-to-End Verification
**Integration closure status:** project ledger 6 Closed / 1 Open / 2 In progress / 2 Deferred; change ledger 1 Closed / 1 Open / 2 In progress / 1 Deferred. PIL-8/ICL-2 and PIL-9/ICL-3 remain In progress with Phase 4 runtime/renderer/operator owners. PIL-10/ICL-4 remains Open with task 8.1 as the exact sample migration/import/approval owner. PIL-11/ICL-5 remains Deferred to `agent-render-package-handoff` with verified typed renderer/package-unavailable behavior.
**Resume:** Clear context → `/opsx:apply production-narration-timeline`
<!-- END-PHASE-HANDOFF:3 -->

## 6. Renderer Consumption of the Canonical Timeline

- [x] 6.1 Replace the renderer storyboard-clock reader contract with a production-timeline reader and extend renderer issue/summary types with timeline artifact identity, coverage, duration, and stale-input diagnostics.
- [x] 6.2 Update timeline validation, preflight, and composition-plan tests so missing/stale/malformed timelines block while current timeline assets, subtitles, warnings, and tool checks retain their existing behavior.
- [x] 6.3 Adapt renderer service planning to consume canonical scene/cue spans and remove independent duration authority from storyboard `startSeconds`/`endSeconds` and coarse narration readiness.

## 7. Narration Stage Read Model and Operator Feedback

- [x] 7.1 Add failing shared-contract/backend tests for the unified narration-stage model, action outcome, invalidation list, last-success metadata, readiness, and recommended-next-action states.
- [x] 7.2 Implement narration-stage composition across segment media validity, measured duration, timing/cues, active exports, timeline freshness, warnings, and current workflow stage status.
- [x] 7.3 Return the refreshed stage model from preview/readiness and every narration mutation route while retaining typed blocking status for failed mutations.

<!-- APPLY-HANDOFF:PHASE-4-AFTER-7.3 -->
### ↳ Incomplete Phase 4 Handoff — resume at task 7.4
> This is a user-requested mid-phase recovery note, not a phase gate. Phase 4
> is incomplete: no full-suite/final build gate, mandatory sweep, final ledger
> audit, or Phase 4 completion handoff has run. Cross-check these claims against
> the current tree before editing, then continue through task 8.5 and the normal
> final gate.

**Branch:** `production-narration-timeline`
**Progress at handoff:** 35/42 tasks complete; tasks 6.1–7.3 complete; next task 7.4
**Test directory:** `tests/13_production-narration-timeline/`

**Implemented public surfaces:**
- `src/render/storyboard-renderer-service.ts`: `RenderProductionTimelineReader` is the renderer clock/readiness boundary. `validateTimeline`, preflight, and composition planning consume current canonical timeline readiness; planning uses canonical spoken spans and cue IDs rather than storyboard absolute seconds.
- `src/render/index.ts`: renderer summaries expose timeline artifact ref/version/hash, canonical coverage/duration, and identity-rich stale diagnostics; `RenderPlanItem.cueIds` preserves caption linkage.
- `src/shared/shell-contracts.ts`: `ShellNarrationStageDto`, `ShellNarrationActionOutcomeDto`, `ShellNarrationMutationResponseDto`, action discriminants, invalidation records, last-success metadata, and recommended-next-action values are the shared shell contract.
- `src/narration/narration-stage.ts`: `composeNarrationStage` is the pure stage-state/next-action composer. It owns no storage, routes, clocks, or mutation side effects.
- `src/narration/narration-subtitle-service.ts`: `NarrationSubtitleService.readStage` composes the current narration stage from preview/readiness and active narration state.
- `src/backend/server.ts`: preview/readiness include refreshed stage state when `readStage` is present; successful mutations return outcome plus stage; blocked mutations retain HTTP 409 and include stage. Deliberately partial injected adapters retain their legacy payload fallback.
- `src/index.ts`: exports `RenderProductionTimelineReader`, `composeNarrationStage`, and `ComposeNarrationStageInput`.

**Behavior and compatibility decisions:**
- A current production timeline is the only renderer timing/readiness authority. Missing, malformed, or stale timelines block. Storyboard `startSeconds`/`endSeconds` remain editorial inputs upstream but renderer validation/planning ignores them as an independent clock.
- Renderer subtitle refs come from `ProductionTimelineFile.inputs.captions`; coarse narration readiness no longer blocks renderer preflight independently.
- Narration next-action order is `generate-audio` → `generate-timing` → `export-subtitles` → `generate-timeline` → `ready-for-render`.
- Mock or legacy audio recommends production audio generation; only verified media contributes to measured duration/readiness.
- Route compatibility fallback exists only for partial injected services without `readStage`; the normal startup-created narration service exposes `readStage`.

**Known incomplete integration that the next tasks must not overlook:**
- `NarrationSubtitleService.readStage` currently constructs the `production-timeline` stage artifact as non-current because the production timeline service/readiness boundary is not yet injected into narration-stage composition. Tasks 7.4–7.5 and 8.2–8.3 must close the actual timeline route/startup/operator loop before PIL-8/ICL-2 or PIL-9/ICL-3 can close.
- The API client and React Narration/Subtitles tab still consume legacy preview/mutation DTOs. Task 7.4 owns the required contract/UI migration and must expose outcomes, timestamps, invalidations, prerequisite controls, legacy guidance, and recommended next action.
- Task 7.5 owns component/browser workflow proof for forward progression and rollback after segment regeneration.
- PIL-10/ICL-4 stays Open until task 8.1 migrates and freshly approves the Path of Exile sample through the normal artifact path.
- Tasks 8.2–8.3 own normal-route sample audio/timing/export/timeline generation plus FFprobe and duration/coverage reconciliation. Task 8.4 owns focused checks, `npm run build`, and full `npm test`. Task 8.5 owns operator documentation.

**Verification already run for tasks 6.1–7.3:**
- `npm test -- tests/10_storyboard-renderer-output` — 11 files / 40 tests passed.
- `npm test -- tests/08_local-frontend-backend-shell/server.test.ts tests/12_surface-artifact-review-shell/narration-preview-route.test.ts tests/13_production-narration-timeline/narration-stage-contract.test.ts tests/13_production-narration-timeline/narration-stage-composition.test.ts` — 4 files / 21 tests passed.
- `npm test -- tests/13_production-narration-timeline/production-provider-startup.test.ts tests/13_production-narration-timeline/narration-stage-contract.test.ts tests/08_local-frontend-backend-shell/server.test.ts` — 3 files / 15 tests passed.
- `npm run build` — passed after task 7.3.
- Full `npm test` has **not** run after tasks 6.1–7.3; the next agent must not treat the focused evidence as a phase gate.

**Ledger state at handoff:**
- Project `planning/integration-ledger.md`: 6 Closed / 1 Open / 2 In progress / 2 Deferred.
- Change-local ledger: 1 Closed / 1 Open / 2 In progress / 1 Deferred.
- PIL-8/ICL-2 and PIL-9/ICL-3 remain In progress for frontend, timeline startup/route integration, sample reconciliation, and runtime reachability.
- PIL-10/ICL-4 remains Open for task 8.1. PIL-11/ICL-5 remains Deferred to `agent-render-package-handoff`.

**Focused checks to start task 7.4:**
- `npm test -- tests/13_production-narration-timeline/narration-stage-contract.test.ts tests/13_production-narration-timeline/narration-stage-composition.test.ts`
- `npm test -- tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx`
- `npm run build`

**Resume instruction:** run `/opsx:apply production-narration-timeline`, treat this as an incomplete mid-phase resume, cross-check the listed public surfaces and focused checks, then begin task 7.4. Do not write the real Phase 4 handoff until tasks 7.4–8.5, the full test/build gate, mandatory sweep, and both ledger audits pass.
<!-- END-APPLY-HANDOFF:PHASE-4-AFTER-7.3 -->

- [x] 7.4 Update the API client and React Narration/Subtitles tab to show action-specific success/timestamps, explicit invalidation, prerequisite-aware controls, legacy regeneration guidance, and the recommended next action.
- [x] 7.5 Add component/browser-workflow tests for generate audio → generate timing → export subtitles → generate timeline, plus segment regeneration and visible rollback to each required next action.

## 8. Sample Migration and End-to-End Verification

- [x] 8.1 Migrate the Path of Exile sample storyboard to structured script links through the normal artifact validation/edit path and record fresh approval metadata.
- [x] 8.2 Generate sample narration through the normal backend route, verify each registered WAV with FFprobe, and retain the optional real-Kokoro smoke test outside the default fake-driven suite.
- [x] 8.3 Generate timing, formatted exports, and the production timeline for the sample; assert final scene end, audio plus explicit non-speech duration, caption coverage, and timeline duration agree within the documented tolerance.
- [x] 8.4 Run focused provider, narration, artifact, timeline, renderer, backend, and frontend tests, then run `npm run build` and the full `npm test` suite.
- [x] 8.5 Update README/operator documentation with provider distinctions, setup verification, artifact locations, action sequence, invalidation semantics, legacy recovery, and the boundary to the later agent-render-package change.
