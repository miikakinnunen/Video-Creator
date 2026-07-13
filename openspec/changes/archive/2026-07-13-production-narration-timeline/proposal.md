## Why

The production pipeline currently reports narration as generated even though the default provider creates only JSON duration estimates, and it derives paragraph-sized captions and renderer timing from those estimates. Real local audio, speech-aligned captions, operator-visible invalidation, and one canonical clock are required before the project can produce a trustworthy render package or publish candidate.

## What Changes

- Replace the misleading development-only `local-tts` behavior with an explicit `mock-tts` provider and introduce a production `kokoro-local` adapter that writes validated playable audio through a stable subprocess boundary.
- Require generated narration segments to reference readable audio with measured duration and media metadata; migrate legacy metadata-only state into an actionable non-renderable state.
- Generate a versioned speech-timing artifact from real narration audio, then deterministically format readable caption cues and derive SRT, VTT, and rich timing JSON from that common source.
- Add a unified narration-stage read model and mutation results that expose what changed, current readiness, invalidated exports, and the recommended next action.
- Introduce a versioned canonical production timeline that links approved script sections, narration segments, audio, speech timing, caption cues, and storyboard scenes, with explicit pause/transition timing and coverage validation.
- Make render preflight consume the canonical production timeline and reject stale or materially divergent script, audio, caption, storyboard, and duration inputs.

## Capabilities

### New Capabilities

- `production-timeline`: Versioned canonical timing and linkage contract across approved script sections, narration audio, caption timing, and storyboard scenes, including coverage, duration, and staleness validation.

### Modified Capabilities

- `narration-subtitle-pipeline`: Require playable measured audio, production timing provenance, readable caption formatting, shared rich/SRT/VTT outputs, legacy-state recovery, and explicit downstream invalidation.
- `provider-configuration`: Distinguish mock and production-local TTS providers and return actionable Kokoro runtime, model, voice, and language preflight results without storing machine configuration in project artifacts.
- `research-script-storyboard-artifacts`: Require structured storyboard links to approved script sections and prevent storyboard narration from silently diverging from approved script content.
- `local-frontend-backend-shell`: Expose one narration-stage read model and visible action outcomes, readiness, invalidation, and recommended-next-action transitions.
- `storyboard-renderer-output`: Validate and consume the canonical production timeline instead of treating independent storyboard timing and coarse narration readiness as sufficient render inputs.

## Impact

- Affects narration provider contracts, persisted narration/timing schemas, subtitle formatting/export, provider registry and validation, storyboard artifact validation, workspace artifact registration and staleness propagation, renderer preflight, Fastify DTO/routes, React narration UI, and their public entrypoints and tests.
- Adds a project-owned Kokoro process adapter and speech-alignment/transcription boundary, with pinned local setup requirements for Python packages/models and existing FFmpeg/FFprobe tooling.
- Existing projects containing `.local-tts.json` pseudo-audio remain readable but become non-renderable until regenerated with a production audio provider.
- The existing `video-script` artifact set remains the editorial input; this change tightens its structured handoff to the runtime timeline rather than recreating the skill.
