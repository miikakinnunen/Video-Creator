## Context

The repo already has project manifests, artifact registration, provider selection, approval unlock decisions, and a local Fastify/React shell. The accepted script artifact is version/hash-bound by the approval workflow, and the shell already reserves a `narration_subtitles` tab as a placeholder. This change turns that reserved stage into the first route-backed media preparation stage while keeping render composition, FFmpeg, publishing, and paid voice services out of scope.

The implementation should follow the existing service-boundary pattern: domain modules own data contracts and persistence, backend routes delegate to injected services, frontend code consumes typed shared DTOs, and entrypoint tests exercise behavior without a browser or external provider.

## Goals / Non-Goals

**Goals:**
- Persist project-local narration and subtitle state for the current approved script.
- Generate and regenerate narration per script segment through a pluggable TTS provider interface with `local-tts` as the default provider.
- Expose segment preview metadata, provider warnings, subtitle timing, `.srt` and `.vtt` exports, and render readiness through service, backend, frontend, and scriptable entrypoint surfaces.
- Register generated audio/subtitle files as project artifacts and update stage status in the workspace manifest.
- Block narration/subtitle and future render readiness only for missing current script approval, required audio, required subtitle timing, provider failure, or stale upstream script state.

**Non-Goals:**
- AI voice cloning, paid TTS clients, or network-backed voice synthesis.
- Final render composition, burned-in subtitle rendering, FFmpeg invocation, visual regression testing, or output publishing.
- Changes to research/script/storyboard artifact structure beyond reading the approved script sections as generation input.
- Replacing the provider registry or storing provider secrets in project artifacts.

## Decisions

1. Introduce `src/narration/` as the domain boundary.
   - Rationale: narration/subtitle behavior has its own state model, generation operations, exports, and readiness rules. A separate module mirrors existing `src/artifacts`, `src/assets`, and `src/sources` ownership boundaries.
   - Alternative considered: fold the feature into `src/artifacts`. That would blur reviewed editorial artifacts with generated media artifacts and make render readiness harder to reason about.

2. Store a single active narration state bundle plus generated files under a project-local narration directory.
   - Rationale: existing services keep current active state in a stable project-relative path and register generated artifacts through the workspace manifest. The narration bundle can record script approval metadata, segment IDs, audio refs, timing ranges, warnings, provider IDs, and export refs while generated audio/subtitle files remain separately inspectable.
   - Alternative considered: store segment state only in the manifest. That would overload manifest artifacts with domain detail and make validation/migration too noisy.

3. Bind narration state to the current script approval metadata.
   - Rationale: the approval workflow already defines script approval as the unlock for narration and subtitle generation. Recording approved artifact version/hash in narration state makes stale detection deterministic after script edits or regenerate requests.
   - Alternative considered: read only the active script text each time. That would allow narration generated from an older approved script to look current after edits.

4. Define a local TTS provider adapter that is deterministic and filesystem-only.
   - Rationale: tests need a free/local default path that creates usable preview metadata without requiring credentials or network access. The adapter can write placeholder audio bytes or fixture-like files with stable durations derived from segment text while exposing the same `generateSegment` contract future providers will implement.
   - Alternative considered: require an installed OS speech engine. That would make CI and local tests environment-dependent.

5. Generate subtitle cues from narration segment timing, then serialize exports.
   - Rationale: subtitle timing must reflect generated narration timing rather than script text alone. The service should calculate contiguous cue windows from segment duration metadata, store cue data, and write `.srt` and `.vtt` exports from the same cue model.
   - Alternative considered: generate subtitles before audio. That would make readiness pass without the required narration timing source.

6. Replace only the Narration/Subtitles shell placeholder.
   - Rationale: render and outputs remain out of scope, but operators need route-backed controls for the implemented stage. Shared DTOs should add narration-specific summaries and request bodies while leaving render/output placeholders intact.
   - Alternative considered: keep the placeholder and expose only a CLI. That would miss the slice requirement that the frontend/backend shell be wired for generation, preview, regeneration, and readiness inspection.

## Risks / Trade-offs

- Local placeholder audio may not sound like production narration -> Mitigation: name the provider and warnings clearly, keep the provider adapter contract compatible with future high-quality providers, and keep generated files deterministic for tests.
- Segment identity may drift if script sections are edited -> Mitigation: derive stable segment IDs from script section IDs/order and invalidate or mark stale when the approved script version/hash changes.
- Subtitle timing quality is limited by provider duration metadata -> Mitigation: treat provider timing as authoritative for this slice, record warnings when timing is estimated, and keep the cue model provider-agnostic.
- Backend/frontend DTOs could grow too broad -> Mitigation: add narration-specific DTOs under shared contracts and keep route handlers as adapters that call the narration service.
- Missing provider configuration could look like a script problem -> Mitigation: return issue codes and remediation messages that distinguish `missing-script-approval`, `provider-not-configured`, generation failures, missing audio, and missing subtitle timing.

## Migration Plan

1. Add narration data contracts, serialization helpers, local provider adapter, service operations, and exports.
2. Add route/client/shared DTO wiring for narration reads, generation, regeneration, subtitle export, and readiness.
3. Update workflow summaries and shell UI so only `narration_subtitles` uses the new route-backed state; keep `render` and `outputs` placeholders.
4. Add scriptable entrypoint coverage for service operations and shell smoke coverage for backend/frontend flows.
5. No existing project data migration is required; projects without narration state should read as blocked or waiting on current script approval.

Rollback is removal of the new routes/module/UI wiring and any generated project-local narration artifacts. Existing research, approval, and provider artifacts are not changed by this slice.

## Open Questions

- Should the local TTS adapter write a minimal valid WAV container or a deterministic text-backed `.audio.json` plus registered pseudo-audio path? Prefer a minimal file format already easy to validate in tests if one exists locally.
- Should generated cues use one subtitle per script segment or split long segment text into multiple cues? For this slice, use one cue per generated segment unless implementation finds an existing script segment model with finer granularity.
