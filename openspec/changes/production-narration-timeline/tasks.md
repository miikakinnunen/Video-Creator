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

Status: Open
Project row: PIL-7
Source: External dependency and configuration audit
Needed by: —
Required closure:
- Pin and verify Python packages/models, voice, alignment engine, cache, and FFprobe requirements.
- Add startup/first-use validation with actionable setup-document pointers and no raw subprocess leakage or silent mock fallback.
Verification:
- Offline verification command, provider-validation tests, optional real-runtime smoke test, and clean-environment documentation check

#### ICL-2: Production narration, timing, timeline, renderer-reader, routes, and UI must be reachable from local startup

Status: Open
Project row: PIL-8
Source: Runtime wiring audit
Needed by: —
Required closure:
- Construct production adapters/services and inject them through the local startup graph.
- Expose timeline and unified narration-stage operations through public entrypoints, Fastify contracts, API client, and operator UI.
Verification:
- Startup dependency audit, command/route smoke tests, frontend workflow test, `npm run build`, and `npm test`

#### ICL-3: Active media registrations and stale state must agree across narration, workspace, timeline, and renderer

Status: Open
Project row: PIL-9
Source: Cross-capability invalidation audit
Needed by: —
Required closure:
- Supersede active export registrations and stale the production timeline after every bound input change while preserving inspectable history.
- Prove narration stage, manifest, timeline readiness, and renderer preflight report the same current state.
Verification:
- Regeneration/retiming integration tests and Path of Exile sample end-to-end reconciliation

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

- [ ] 1.1 Add a bounded Kokoro/alignment spike harness that emits a versioned JSON result and uses a disposable output directory.
- [ ] 1.2 Install and pin a supported Python, `kokoro-onnx`, model, English voice, alignment/transcription engine, and model in the documented local environment; record cache paths without adding machine-absolute paths to project artifacts.
- [ ] 1.3 Generate one fixed English WAV, inspect its audio stream and nonzero duration with FFprobe, and record cold-start time, peak-memory observation, voice/speed result, and supported-platform assumptions.
- [ ] 1.4 Add an offline runtime verification command and setup documentation covering packages, models, cache, voice, FFprobe, optional language tooling, and clean-machine recovery.
- [ ] 1.5 Gate production adapter work on the spike result; if Kokoro or alignment cannot satisfy the design boundary, amend the design and tasks before continuing.

## 2. Production TTS Provider and Playable Audio Contract

- [ ] 2.1 Add failing provider registry/configuration tests for `kokoro-local`, development-only `mock-tts`, read-only `local-tts` alias migration, production default selection, and machine-local settings redaction.
- [ ] 2.2 Rename the deterministic adapter and fixtures to `mock-tts`, preserve legacy metadata reads, and prove mock/legacy results never satisfy renderable narration readiness.
- [ ] 2.3 Define the versioned TypeScript/Python JSON process protocol, injectable executor, cancellation/timeout behavior, safe stderr mapping, and temporary-output containment tests.
- [ ] 2.4 Implement the project-owned Kokoro worker and `KokoroTtsProviderAdapter` using the pinned runtime, configured voice/speed/model, and atomic temporary output flow.
- [ ] 2.5 Add the media inspector boundary and FFprobe adapter that verifies readable audio, path containment, container, codec, sample rate, channel count, byte size, and measured nonzero duration before promotion.
- [ ] 2.6 Version narration segment/provider metadata and implement v1 `.local-tts.json` migration into preserved, inspectable `legacy-metadata-audio` recovery state.
- [ ] 2.7 Wire production provider validation/factory/startup dependencies with actionable issue codes and setup-document pointers for every missing Python, package, model, voice, language, and FFprobe prerequisite.

## 3. Speech Timing, Caption Formatting, and Export Supersession

- [ ] 3.1 Define versioned speech phrase/word timing, confidence/provenance, formatted cue, input-audio-hash, validation, serialization, and hashing contracts with malformed/stale fixture coverage.
- [ ] 3.2 Implement the injectable alignment/transcription process adapter using the pinned runtime and map divergence, confidence, subprocess, and model failures into typed recovery issues.
- [ ] 3.3 Implement production timing generation from verified audio and prove missing, mock, legacy, or changed audio blocks or stales timing by segment identity.
- [ ] 3.4 Implement the pure deterministic caption formatter with punctuation-aware line breaking, character/line limits, reading-speed bounds, cue-duration bounds, non-overlap, and safe-gap tests.
- [ ] 3.5 Generate rich timing JSON, SRT, and VTT from the same cue identities and add cross-format equality and final-audio-bound tests.
- [ ] 3.6 Implement active export supersession and manifest registration cleanup so retiming/regeneration preserves historical files but never advertises stale exports as current.

## 4. Structured Storyboard-to-Script Linkage

- [ ] 4.1 Add `scriptSectionIds` and deterministic normalized narration comparison to storyboard models, validators, serialization, edit paths, fixtures, and public artifact contracts.
- [ ] 4.2 Add validation tests for complete ordered coverage, unknown/duplicate/missing links, prose-only links, and narration that materially diverges from the linked approved script.
- [ ] 4.3 Update the `video-script` artifact schema/guidance and sample import documentation to emit structured section links without recreating its editorial generation behavior in the application.
- [ ] 4.4 Implement legacy storyboard migration guidance that preserves the artifact for review and requires explicit edits plus fresh storyboard approval before timeline generation.

## 5. Versioned Canonical Production Timeline

- [ ] 5.1 Add `src/timeline/` public contracts for input identities, spoken/pause/transition spans, scene/script/segment/audio/cue links, readiness summaries, issue codes, and artifact paths.
- [ ] 5.2 Implement deterministic timeline serialization, meaningful-content hashing, schema validation, previous-valid preservation, version history, and malformed-input fixtures.
- [ ] 5.3 Implement reader boundaries for current approved script/storyboard, verified narration audio, production speech timing, and formatted captions without exposing upstream file layouts.
- [ ] 5.4 Implement deterministic scene-span allocation from measured section audio and positive storyboard timing weights, with explicit pause/transition spans and stable rounding behavior.
- [ ] 5.5 Implement coverage and tolerance validation for ordering, overlaps, explained gaps, scene/script/audio/cue coverage, input hashes, and final duration agreement.
- [ ] 5.6 Persist/register the active timeline and prior versions, preserve the previous valid timeline on failure, and stale it after any bound script, storyboard, audio, timing, or caption change.
- [ ] 5.7 Expose generate/read/validate/readiness operations through timeline exports and a scriptable command entrypoint with fake-driven integration tests.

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
