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

Status: In progress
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

#### ICL-3: Active media registrations and stale state must agree across narration, workspace, timeline, and renderer

Status: In progress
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

#### ICL-4: Video-script output must provide structured storyboard-to-script linkage

Status: Open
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

#### ICL-5: Agent-authored render package consumption remains owned by the later render-package change

Status: Deferred
Project row: PIL-11
Source: Downstream capability audit
Needed by: Future `agent-render-package-handoff` change grouping issues 6 and 8–10 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Consume the canonical production timeline, current narration/caption artifacts, and registered assets in a frozen versioned agent-authored HyperFrames package.
- Preserve the current typed renderer/package-unavailable behavior until that change is implemented.
Verification:
- Existing renderer-unavailable shell smoke coverage; future render-package import/preflight integration test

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

## 6. Renderer Consumption of the Canonical Timeline

- [ ] 6.1 Replace the renderer storyboard-clock reader contract with a production-timeline reader and extend renderer issue/summary types with timeline artifact identity, coverage, duration, and stale-input diagnostics.
- [ ] 6.2 Update timeline validation, preflight, and composition-plan tests so missing/stale/malformed timelines block while current timeline assets, subtitles, warnings, and tool checks retain their existing behavior.
- [ ] 6.3 Adapt renderer service planning to consume canonical scene/cue spans and remove independent duration authority from storyboard `startSeconds`/`endSeconds` and coarse narration readiness.

## 7. Narration Stage Read Model and Operator Feedback

- [ ] 7.1 Add failing shared-contract/backend tests for the unified narration-stage model, action outcome, invalidation list, last-success metadata, readiness, and recommended-next-action states.
- [ ] 7.2 Implement narration-stage composition across segment media validity, measured duration, timing/cues, active exports, timeline freshness, warnings, and current workflow stage status.
- [ ] 7.3 Return the refreshed stage model from preview/readiness and every narration mutation route while retaining typed blocking status for failed mutations.
- [ ] 7.4 Update the API client and React Narration/Subtitles tab to show action-specific success/timestamps, explicit invalidation, prerequisite-aware controls, legacy regeneration guidance, and the recommended next action.
- [ ] 7.5 Add component/browser-workflow tests for generate audio → generate timing → export subtitles → generate timeline, plus segment regeneration and visible rollback to each required next action.

## 8. Sample Migration and End-to-End Verification

- [ ] 8.1 Migrate the Path of Exile sample storyboard to structured script links through the normal artifact validation/edit path and record fresh approval metadata.
- [ ] 8.2 Generate sample narration through the normal backend route, verify each registered WAV with FFprobe, and retain the optional real-Kokoro smoke test outside the default fake-driven suite.
- [ ] 8.3 Generate timing, formatted exports, and the production timeline for the sample; assert final scene end, audio plus explicit non-speech duration, caption coverage, and timeline duration agree within the documented tolerance.
- [ ] 8.4 Run focused provider, narration, artifact, timeline, renderer, backend, and frontend tests, then run `npm run build` and the full `npm test` suite.
- [ ] 8.5 Update README/operator documentation with provider distinctions, setup verification, artifact locations, action sequence, invalidation semantics, legacy recovery, and the boundary to the later agent-render-package change.
