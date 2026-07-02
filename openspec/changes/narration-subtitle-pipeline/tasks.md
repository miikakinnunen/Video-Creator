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

- [ ] 1.1 Add failing tests for narration state contracts, segment preview DTOs, validation issue codes, subtitle cue/export references, and render preflight issue shapes.
- [ ] 1.2 Create `src/narration/` public types for narration segments, generation status, provider results, subtitle cues, export records, readiness results, and service inputs/outputs.
- [ ] 1.3 Add serialization/runtime validation helpers for persisted narration state, including schema version, project ID, approved script metadata, generated segments, warnings, cues, and export references.
- [ ] 1.4 Add deterministic test fixtures/helpers under `tests/09_narration-subtitle-pipeline/` for approved script projects, provider selections, local TTS output, and stale script metadata.
- [ ] 1.5 Export narration contracts from `src/narration/index.ts` and the package public surface without leaking project-local file layout.

## 2. Narration Generation Service

- [ ] 2.1 Add failing service tests for blocking generation without current script approval, accepting current script approval, and marking existing narration stale after script metadata changes.
- [ ] 2.2 Define the TTS provider adapter interface and implement a deterministic `local-tts` adapter that returns generated audio references, durations, timing quality, and provider warnings without network access.
- [ ] 2.3 Implement narration workspace preparation that loads projects, reads active script/approval metadata through injected artifact and approval boundaries, and creates the project-local narration directory.
- [ ] 2.4 Implement full-project segment generation that derives stable segment IDs from the approved script, calls the selected TTS provider, persists active narration state, registers generated audio artifacts, and updates the `narration_subtitles` stage.
- [ ] 2.5 Implement single-segment generation and regeneration that updates only the requested segment while preserving unaffected segment metadata.
- [ ] 2.6 Preserve previous valid narration state when provider construction, provider execution, workspace registration, or validation fails.
- [ ] 2.7 Return guided provider and approval recovery messages for missing script approval, stale script approval, unsupported segment IDs, unavailable provider configuration, and provider generation errors.
- [ ] 2.8 Add service read operations for segment preview metadata and narration warnings that do not require callers to know narration file paths.

## 3. Subtitle Timing, Exports, And Readiness

- [ ] 3.1 Add failing tests for subtitle timing generation from narration durations, missing-audio blocking, and cue recalculation after one segment is regenerated.
- [ ] 3.2 Implement subtitle cue generation from current narration segment timing with deterministic contiguous start/end times and segment-linked cue metadata.
- [ ] 3.3 Implement `.srt` and `.vtt` serializers plus export persistence and workspace artifact registration for both subtitle files.
- [ ] 3.4 Implement narration/subtitle readiness and burned-in subtitle readiness reads that distinguish ready, blocked, stale, missing audio, missing timing, missing export, and provider-warning states.
- [ ] 3.5 Implement render preflight issue reads that block only for current required narration audio, subtitle timing, or stale script metadata problems.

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
