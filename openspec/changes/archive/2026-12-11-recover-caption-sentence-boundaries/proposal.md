## Why

Caption generation can block when the recognizer mishears a word at a sentence edge and punctuates the nearby sentence break differently from the approved script. In “Moon landing was faked,” the recognizer returned “Cacing pointed to the empty sky, one theory says …” and the Narration tab offered playback without an approval action, even though the surrounding words were timed.

## What Changes

- Recover a sentence-edge caption correction automatically when original timed words uniquely locate the approved sentence break and the other correction checks pass.
- Offer listening review for an eligible timed passage when the app can present a specific proposed break but automatic recovery is inconclusive. Keep timing retry and segment regeneration available for their existing uses.
- Apply recovery through ordinary subtitle timing and cached caption refresh. Retain the original recording, transcript, word measurements, and approved script. Preserve the evidence used for the correction across reload and export.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `narration-subtitle-pipeline` supports verified sentence-break inference and source-bound listening confirmation for eligible sentence-edge mismatches.
- `local-frontend-backend-shell` exposes the proposed break, original audio, and the next action in Narration & Subtitles.

## Impact

Affects caption reconciliation and proof replay, narration diagnostics, the existing excerpt and review operations, and publication and freshness checks for downstream consumers. Uses the existing local alignment model, project storage, and caption workflow.
