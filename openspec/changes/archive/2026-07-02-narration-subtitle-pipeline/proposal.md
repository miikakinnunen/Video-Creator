## Why

Approved scripts currently stop at review and cannot be turned into timed narration assets or subtitle files that downstream render work can depend on. This change adds the missing media-prep stage so operators can generate, preview, repair, and validate narration/subtitle readiness before render composition exists.

## What Changes

- Add a narration/subtitle service that requires a current approved script before generating segment audio.
- Support segment-level TTS generation through the existing provider registry, using the free/local TTS provider as the default path and preserving room for future paid providers.
- Persist segment preview metadata, per-segment generation status, warnings, and provider recovery guidance in project artifacts.
- Allow a single script segment to be regenerated without replacing all narration output.
- Generate subtitle timing from narration timing and export `.srt` and `.vtt` subtitle artifacts.
- Expose burned-in subtitle readiness and blocking rules so final render is blocked only when required audio or timing is missing.
- Wire local backend routes and the Narration/Subtitles frontend tab to generate, preview, regenerate, export, and inspect readiness by segment.

## Capabilities

### New Capabilities
- `narration-subtitle-pipeline`: Segment-level narration generation, subtitle timing/export, preview metadata, regeneration, readiness validation, and recovery warnings for approved scripts.

### Modified Capabilities
- `local-frontend-backend-shell`: Replace the Narration/Subtitles placeholder behavior with route-backed operator controls and readiness display for the implemented narration/subtitle stage.

## Impact

- Affected code: new narration/subtitle module under `src/`, public exports, workspace artifact registration, backend route contracts, workflow summaries, frontend API/client/state, and the Narration/Subtitles dashboard tab.
- Affected tests: new TDD coverage under a `09_narration-subtitle-pipeline` test area plus focused backend and frontend shell tests.
- Dependencies: uses existing workspace, provider configuration, artifact service, approval workflow, manifest registration, and local shell contracts; no paid TTS provider or render composition dependency is introduced.
