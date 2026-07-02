<!-- PHASE-PLAN sections=6 tasks=32 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Narration Domain And Subtitle Core (Sections 1–3 · heavy · 18 tasks)
  · Section 1: Data Contracts, Fixtures, And Exports (5 tasks, medium)
  · Section 2: Narration Generation Service (8 tasks, heavy)
  · Section 3: Subtitle Timing, Exports, And Readiness (5 tasks, medium)

Phase 2 — Shell Wiring And Verification (Sections 4–6 · medium · 14 tasks)
  · Section 4: Backend Routes And Scriptable Entrypoint (5 tasks, medium)
  · Section 5: Frontend Narration/Subtitles Tab (5 tasks, medium)
  · Section 6: Integration, Regression, And Documentation Checks (4 tasks, light)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; Phase 2 consumes the narration service contracts produced by Phase 1, and a handoff can cleanly capture DTO names, route shapes, and any provider/timing decisions.

Why not an even split:
- Splitting midway through the service would separate generation from subtitle readiness, which are strongly coupled by the requirement that subtitle timing comes from narration timing.
<!-- END-PHASE-PLAN -->

## 1. Data Contracts, Fixtures, And Exports

- [x] 1.1 Add failing tests for narration state contracts, segment preview DTOs, validation issue codes, subtitle cue/export references, and render preflight issue shapes.
- [x] 1.2 Create `src/narration/` public types for narration segments, generation status, provider results, subtitle cues, export records, readiness results, and service inputs/outputs.
- [x] 1.3 Add serialization/runtime validation helpers for persisted narration state, including schema version, project ID, approved script metadata, generated segments, warnings, cues, and export references.
- [x] 1.4 Add deterministic test fixtures/helpers under `tests/09_narration-subtitle-pipeline/` for approved script projects, provider selections, local TTS output, and stale script metadata.
- [x] 1.5 Export narration contracts from `src/narration/index.ts` and the package public surface without leaking project-local file layout.

## 2. Narration Generation Service

- [x] 2.1 Add failing service tests for blocking generation without current script approval, accepting current script approval, and marking existing narration stale after script metadata changes.
- [x] 2.2 Define the TTS provider adapter interface and implement a deterministic `local-tts` adapter that returns generated audio references, durations, timing quality, and provider warnings without network access.
- [x] 2.3 Implement narration workspace preparation that loads projects, reads active script/approval metadata through injected artifact and approval boundaries, and creates the project-local narration directory.
- [x] 2.4 Implement full-project segment generation that derives stable segment IDs from the approved script, calls the selected TTS provider, persists active narration state, registers generated audio artifacts, and updates the `narration_subtitles` stage.
- [x] 2.5 Implement single-segment generation and regeneration that updates only the requested segment while preserving unaffected segment metadata.
- [x] 2.6 Preserve previous valid narration state when provider construction, provider execution, workspace registration, or validation fails.
- [x] 2.7 Return guided provider and approval recovery messages for missing script approval, stale script approval, unsupported segment IDs, unavailable provider configuration, and provider generation errors.
- [x] 2.8 Add service read operations for segment preview metadata and narration warnings that do not require callers to know narration file paths.

## 3. Subtitle Timing, Exports, And Readiness

- [x] 3.1 Add failing tests for subtitle timing generation from narration durations, missing-audio blocking, and cue recalculation after one segment is regenerated.
- [x] 3.2 Implement subtitle cue generation from current narration segment timing with deterministic contiguous start/end times and segment-linked cue metadata.
- [x] 3.3 Implement `.srt` and `.vtt` serializers plus export persistence and workspace artifact registration for both subtitle files.
- [x] 3.4 Implement narration/subtitle readiness and burned-in subtitle readiness reads that distinguish ready, blocked, stale, missing audio, missing timing, missing export, and provider-warning states.
- [x] 3.5 Implement render preflight issue reads that block only for current required narration audio, subtitle timing, or stale script metadata problems.
<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–3 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 216 tests passing · build clean · branch: 09-narration-subtitle-pipeline
**Build check:** npm run build
**Test directory:** tests/09_narration-subtitle-pipeline/

**Decisions carried forward:**
- src/narration/index.ts:10: `narrationSchemaVersion` is `1`.
- src/narration/index.ts:13: `NarrationGenerationStatus` values are exactly `pending`, `generated`, `failed`, `stale`.
- src/narration/index.ts:16: `NarrationTimingQuality` values are exactly `exact`, `estimated`.
- src/narration/index.ts:19: `SubtitleExportFormat` values are exactly `srt`, `vtt`.
- src/narration/index.ts:22: `NarrationReadinessStatus` values are exactly `ready`, `blocked`, `stale`, `warning`.
- src/narration/index.ts:25: `NarrationValidationIssueCode` values are exactly `missing-script-approval`, `stale-script-approval`, `invalid-script-approval`, `superseded-script-approval`, `provider-not-configured`, `provider-generation-failed`, `unknown-segment`, `missing-audio`, `missing-timing`, `missing-export`, `unsupported-schema-version`, `malformed-field`.
- src/narration/narration-subtitle-service.ts:30: service `capability` is `narration-subtitle-pipeline`.
- src/narration/narration-subtitle-service.ts:33: active persisted state path is `artifacts/narration/active.json`.
- src/narration/narration-subtitle-service.ts:36: generated audio directory is `artifacts/narration/audio`.
- src/narration/narration-subtitle-service.ts:39 and src/narration/narration-subtitle-service.ts:42: subtitle export paths are `artifacts/narration/subtitles.srt` and `artifacts/narration/subtitles.vtt`.
- src/narration/narration-subtitle-service.ts:48: active state workspace artifact ID is `narration-state`.
- src/narration/narration-subtitle-service.ts:51: workflow stage ID is `narration_subtitles`.
- src/index.ts:60 and src/index.ts:66: package public surface exports narration state validators, service factory/default provider factory, local TTS provider, subtitle cue generation, and SRT/VTT serializers.

**Patterns established:**
- Service operations return structured result unions with `status` discriminants and `issues` arrays instead of throwing for approval, provider, unknown-segment, timing, export, readiness, and preflight recovery.
- The narration service takes injected `scriptReader`, `approvalReader`, `providerSelection`, `providerFactory`, and workspace methods; Phase 2 route/entrypoint code should construct or inject these boundaries rather than reaching into artifact, approval, provider, or filesystem internals.
- Segment IDs are derived as `script-${section.kind.replaceAll("_", "-")}`; empty script section text uses `absenceReason` when present for generation text.
- Failed provider construction, provider execution, workspace registration, or candidate validation preserves the previous active narration state.
- Subtitle timing uses one cue per narration segment with contiguous start/end seconds from segment duration metadata.

**Design divergence (if any):**
- design.md left the local audio format open; implemented `local-tts` as deterministic JSON pseudo-audio metadata at `artifacts/narration/audio/<segmentId>.local-tts.json` because it is inspectable and stable in tests.
- design.md left cue granularity open; implemented one subtitle cue per generated script segment because Phase 1 has no finer approved text timing source.

**Next phase covers:** Sections 4–6 — Backend Routes And Scriptable Entrypoint; Frontend Narration/Subtitles Tab; Integration, Regression, And Documentation Checks
**Resume:** Clear context → `/opsx:apply narration-subtitle-pipeline`
<!-- END-PHASE-HANDOFF:1 -->

## 4. Backend Routes And Scriptable Entrypoint

- [ ] 4.1 Add failing backend route tests for narration preview reads, generate-all, generate-segment/regenerate, subtitle timing, subtitle export, readiness reads, and provider/approval recovery responses.
- [ ] 4.2 Extend shared shell contracts with narration DTOs and request bodies while removing `narration_subtitles` from placeholder-only typing and leaving `render` and `outputs` placeholders intact.
- [ ] 4.3 Inject the narration service into the local shell server and add `/api/projects/:projectId/narration/*` routes that delegate to the service and return typed success or recovery payloads.
- [ ] 4.4 Update workflow summary adapters so the Narration/Subtitles stage uses narration readiness while Render and Outputs continue to show route-backed placeholders.
- [ ] 4.5 Add a minimal scriptable narration entrypoint for generate, regenerate, preview, timing, export, readiness, and render-preflight operations.

## 5. Frontend Narration/Subtitles Tab

- [ ] 5.1 Add failing frontend smoke tests for opening the Narration/Subtitles tab, viewing provider/readiness issues, generating narration, regenerating one segment, exporting subtitles, and refreshing readiness.
- [ ] 5.2 Extend the shell API client with narration preview, generation, regeneration, timing, export, readiness, and render-preflight methods.
- [ ] 5.3 Replace the Narration/Subtitles placeholder UI with route-backed segment preview rows, status/warning display, generation controls, regeneration controls, export controls, and burned-in subtitle readiness.
- [ ] 5.4 Keep disabled/loading/recovery states consistent with existing stage actions so unavailable providers or missing approval guide the operator without stale UI state.
- [ ] 5.5 Verify Render and Outputs tabs still display placeholder readiness and do not attempt narration, rendering, or publishing actions.

## 6. Integration, Regression, And Documentation Checks

- [ ] 6.1 Add integration tests that cover an approved-script project from narration generation through subtitle export and readiness passing.
- [ ] 6.2 Add regression tests for stale script approval, missing segment audio, missing subtitle timing, and provider failure preserving previous valid state.
- [ ] 6.3 Run targeted narration, backend shell, frontend shell, provider, artifact, approval, and workspace tests.
- [ ] 6.4 Run full typecheck/build verification and update any public README or roadmap status notes that are required by the repo conventions.
