## Why

Production captions satisfy numeric reading-speed limits but repeatedly flash one- and two-word fragments during continuous narration. The double-slit output contains 73 of 200 cues shorter than one second; around 20–23 seconds, coherent speech becomes successive 0.4–0.65 second fragments. Earlier-finish scheduling currently outranks readable grouping.

## What Changes

- Prefer longer coherent caption groups during continuous speech, with approximately five words as a soft target rather than a mandatory minimum.
- Prefer display durations of at least one second when feasible, retaining short natural utterances, pauses, segment boundaries and genuinely constrained cues as valid exceptions.
- Rank complete feasible schedules for viewing comfort instead of using earliest completion as the primary quality objective. Preserve constructive feasibility, synchronization, all spoken text, source timing and audio.
- Permit grouping across artificial transcription phrase boundaries within a narration segment when speech is continuous; preserve every contributing phrase identity and prefer natural sentence/pause boundaries.
- Verify the choice using synthetic regressions, independent small-input feasibility/quality checks, the reported passage and the normal timing → exports → timeline → caption-analyzer path. Document explicit regeneration for existing projects.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `narration-subtitle-pipeline`: Strengthen deterministic caption formatting to prefer stable, coherent groups with soft word-count and dwell-time targets without sacrificing hard timing constraints or feasibility.

## Impact

Primary code: `src/narration/caption-formatter.ts`, production formatter defaults in `narration-subtitle-service.ts`, and their tests. Grouped cues may contain multiple existing `phraseIds`; audit consumers rather than introduce a persistence schema. Exports, timeline association, downstream staleness and structured caption analysis must retain their existing contracts. No new dependencies, model, credential, frontend setting or runtime service is planned.

## Non-goals

Narration speed/TTS changes, caption layout or audio mastering, quality-policy overrides, a new publication blocker for short cues, automatic live-project repair, render-package authoring and full-video rendering. The completed but unarchived `fix-caption-display-allocation` change remains untouched; its deployed synchronization/feasibility behavior is a compatibility constraint, not an unfinished prerequisite.
