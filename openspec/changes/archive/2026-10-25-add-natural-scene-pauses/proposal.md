## Why

Visual scenes currently change during continuous speech, sometimes mid-sentence. In double-slit `local-shell-4`, scene 3 → 4 occurs at 70.827 seconds inside “creates the bright and dark fringes”; typical within-scene sentence pauses are already around 0.62 seconds, so a distinct natural transition needs both speech-aware placement and a slightly longer pause.

## What Changes

- Align each storyboard scene transition with the corresponding completed thought in measured narration, using approved scene narration/linkage and editorial duration targets without cutting words or sentences.
- Ensure 1.0 seconds of total silence at each inter-scene boundary, counting existing silence and preserving longer pauses. Switch visuals 0.4 seconds before the following speech resumes; animations inside a scene are unaffected.
- Centralize `scenePauseSeconds` and the visual lead-in policy in typed production configuration. Changing the pause rebuilds derived audio, mapped captions, canonical timeline and successor package inputs without rerunning TTS.
- Preserve original narration and alignment; materialize deterministic audio slices and explicit inserted silence, with one source-to-production time map shared by captions and scenes.
- Wire generation, readiness, freshness, recovery and frozen package authoring through the existing command and local-shell operations. Preserve historical approved packages and renders.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `production-timeline`: Replace proportional-only scene cuts with safe speech-aligned boundaries, configurable pause planning, source-to-production mapping and policy-bound freshness.
- `narration-subtitle-pipeline`: Derive paced audio and production-clock subtitle successors from unchanged source narration and alignment, preserving caption readability and source provenance.
- `render-package-lifecycle`: Freeze paced audio placement, mapped caption timing and scene visibility from the same canonical plan and reject inconsistent authoring.
- `local-frontend-backend-shell`: Reach pacing through existing timeline generation and expose actionable pacing/staleness recovery from the narration workflow.

## Impact

Affects `src/timeline`, narration timing/export orchestration, backend startup/routes, timeline command, stage/readiness projection, render-package input adapters and `.codex/skills/video-render-package` producer guidance. Requires versioned pacing metadata and explicit source ranges; existing persisted timelines/packages remain readable. Reuse existing local PCM WAV, FFprobe/FFmpeg and Python/ONNX capabilities. The approved [acoustic refinement contract](acoustic-implementation-contract.md) adds one explicitly installed pinned CPU model for conflicting/touching aligned boundaries; it preserves raw recognition and caches separate evidence for pause-only reuse. No new credential or service.

## Non-goals

Changing narration delivery within scenes, regenerating TTS to adjust pauses, per-scene pause editors, a new settings screen, automatic mutation of existing projects, video-clip intake, or changing existing publication caption limits. This proposal does not implement or modify the external double-slit project.
