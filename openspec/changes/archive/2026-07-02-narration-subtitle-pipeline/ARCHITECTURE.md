# Architecture: Narration Subtitle Pipeline

## What This Slice Built

This slice adds the media-prep step between approved scripts and future rendering. A project with a current script approval can now generate per-segment narration through a pluggable TTS boundary, store the generated narration state, derive subtitle timing from narration durations, export `.srt` and `.vtt` files, and report whether narration/subtitles are ready for burned-in render work.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/narration/index.ts` | Defines the public narration/subtitle data contract: state shape, segment previews, warnings, issue codes, subtitle cues, exports, and readiness results. It does not read files or call providers. |
| `src/narration/narration-state.ts` | Serializes, hashes, and validates persisted narration state. It does not decide approval freshness, mutate manifests, or perform generation. |
| `src/narration/local-tts-provider.ts` | Implements the deterministic local `local-tts` adapter and writes inspectable JSON pseudo-audio metadata. It does not choose providers or update project state. |
| `src/narration/subtitle-export.ts` | Generates one contiguous subtitle cue per narration segment and serializes cues to SRT/VTT text. It does not persist or register exports. |
| `src/narration/narration-subtitle-service.ts` | Coordinates script approval checks, provider execution, narration persistence, artifact registration, subtitle timing/export, readiness, and render preflight. It does not own script artifacts, approval records, or provider selection storage. |
| `src/entrypoint/narration-command.ts` | Provides the scriptable command surface for generate, regenerate, preview, timing, export, readiness, and render-preflight operations. It expects service dependencies to be injected. |
| `src/shared/shell-contracts.ts` | Adds typed narration DTOs and marks `narration_subtitles` as the route-backed media stage while leaving render and outputs as placeholders. |
| `src/backend/start.ts` | Wires the narration service into the local shell using existing artifact, approval, provider-selection, and workspace services. |
| `src/backend/server.ts` | Exposes `/api/projects/:projectId/narration/*` routes that delegate to the narration service and return typed success or recovery payloads. |
| `src/backend/workflow-summaries.ts` | Turns narration readiness into the shell stage summary for `narration_subtitles`. |
| `src/frontend/api-client.ts` | Adds typed frontend client methods for narration preview, generation, segment regeneration, subtitle timing/export, readiness, and render preflight. |
| `src/frontend/App.tsx` | Replaces the Narration/Subtitles placeholder tab with route-backed preview rows, generation controls, segment regeneration, subtitle export controls, and readiness display. |
| `src/index.ts` | Re-exports the narration validators, service factory, default provider factory, local provider, subtitle helpers, command entry point, and public constants from the package surface. |
| `tests/09_narration-subtitle-pipeline/` | Holds the slice coverage for public contracts, validation, generation, regeneration, subtitle timing/export/readiness, shell integration, and scriptable commands. |

## How It Fits Together

    shell/API/command caller
              -> createNarrationSubtitleService(deps)
              -> read current script approval + active script metadata
              -> selected TTS provider generates segment audio metadata
              -> artifacts/narration/active.json + audio refs are persisted and registered
              -> generateSubtitleTiming() builds cues from segment durations
              -> exportSubtitles() writes subtitles.srt and subtitles.vtt
              -> readReadiness()/readRenderPreflight() report downstream readiness

Generation is blocked with structured `status: "blocked"` results when the script approval is missing, stale, invalid, or superseded, when the provider cannot be built, when a segment ID is unknown, or when provider generation fails. Timing/export/readiness calls also return typed issue arrays for missing audio, missing timing, missing exports, malformed state, or stale script metadata; callers do not need to catch exceptions for normal recovery paths.

## Entry Points

- `src/narration/narration-subtitle-service.ts :: createNarrationSubtitleService` — start here for the main service contract and the order of generation, timing, export, readiness, and preflight operations.
- `src/backend/server.ts :: createLocalShellServer` — start here for the HTTP route surface consumed by the shell.
- `src/frontend/App.tsx :: NarrationTab` — start here for the operator-facing workflow in the local shell.

## Key Decisions in Plain Language

- **What:** Narration state is bound to current script approval metadata. **Why:** Narration generated from an older script must become stale after the approved script changes.
- **What:** The active state is stored at `artifacts/narration/active.json`, audio metadata under `artifacts/narration/audio`, and subtitles at `artifacts/narration/subtitles.srt` and `artifacts/narration/subtitles.vtt`. **Why:** The manifest can register stable artifact references while the files remain easy to inspect.
- **What:** Service operations return discriminated results and issue arrays instead of throwing for normal recovery cases. **Why:** Backend routes, the UI, commands, and future render preflight can all show the same actionable messages.
- **What:** The default `local-tts` provider writes deterministic JSON pseudo-audio metadata. **Why:** The slice needs free, networkless, test-stable generation while keeping the provider contract open for real TTS providers later.
- **What:** Subtitle timing uses one cue per generated script segment. **Why:** This was a documented design divergence because the slice has no finer approved text timing source yet.

## What This Slice Does NOT Own

- Does not implement voice cloning, paid TTS clients, network-backed speech synthesis, or provider secrets storage.
- Does not compose or render final video, burn subtitles into video, invoke FFmpeg, or publish outputs; that belongs to the later storyboard/render/output slice.
- Does not change research, script, or storyboard artifact structures beyond reading the approved script sections.
- Does not replace approval workflow state, provider registry/storage, or workspace manifest ownership; it consumes those through injected boundaries.
- Does not make the Render or Outputs tabs route-backed production stages; they remain placeholders.

## How to Verify

    npm test -- tests/09_narration-subtitle-pipeline/
