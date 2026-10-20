## Why

Production caption allocation rejects feasible narration, blocking subtitle exports and the canonical timeline. Investigation reproduced the durable two-phrase example and rejection of all six double-slit segments with matching source WAV hashes; current guidance hides the failure details and recommends an unchanged timing retry.

## What Changes

- Separate aligned source spans from caption display intervals with an explicit bounded synchronization policy and deterministic allocation that retains a feasible continuation.
- Preserve all aligned text, word timing, WAV bytes, audio bounds, 42-character/two-line layout, 20 cps, 0.4–7 second durations and 40 ms gaps.
- Verify allocation through normal timing, global offsets, rich/SRT/VTT export, analyzer and timeline boundaries, including durable failure, historical export preservation and recovery.
- Surface affected segment/cue and meaningful available/required display time; distinguish missing alignment from failed formatting and earlier audio success from subtitle success. Keep explicit retry available without promising it will resolve unchanged evidence.
- Add durable synthetic regressions and an opt-in disposable-copy double-slit verification. Capture current findings in `investigation.md`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `narration-subtitle-pipeline`: Require bounded display timing independent of exact aligned spans, deterministic feasible allocation, and truthful timing failure diagnostics.
- `local-frontend-backend-shell`: Present formatting blockers and recovery separately from missing timing and prior successful audio operations.

## Impact

Primary code: `src/narration/caption-formatter.ts`, `narration-subtitle-service.ts`, `narration-stage.ts`, shared shell contracts, backend narration projection and `src/frontend/App.tsx`. Existing timeline, export and quality contracts constrain integration; their semantics do not change. No new package, provider, credential or runtime service is planned. Existing optional caption options remain source compatible; any added synchronization settings have production defaults.

This is a correction to shipped caption behavior, not a dependency on an unarchived implementation. PIL-31 remains an existing unfinished caption integration obligation and will be extended without erasing prior evidence. Live-project repair, script rewriting, TTS regeneration, policy relaxation, package authoring and rendering are outside scope.
