## Why

The pronunciation checker occasionally groups ordinary words or multiple numbers into an unsupported expression. Operators need to resolve the exact occurrence from Narration and finish subtitle export while retaining the approved editorial text and the checks on what was actually recorded.

## What Changes

- Offer **Use wording as written** and **Set spoken wording** on eligible pronunciation blockers, including entries without an available interpretation.
- Preview the text that will be sent to synthesis. Save and revoke each decision against the current approved occurrence, and guide the operator to the next explicit action.
- Carry the same decision through synthesis, alignment, caption reconciliation, and export. Preserve the approved caption wording, and report genuine recognition or timing mismatches with the available measured evidence.
- Keep existing numeric interpretations and recording review available. This change covers the two recovery actions above. A phrase-splitting editor and a general override for caption or pacing failures are outside its scope.

## Capabilities

### New Capabilities

### Modified Capabilities

- `numeric-speech-normalization` gains source-bound recovery decisions for eligible rejected phrases and protects identifiable numeric meaning.
- `local-frontend-backend-shell` exposes the two actions and their outcomes through the existing Narration workflow and pronunciation contracts.
- `narration-subtitle-pipeline` reconciles recovered phrases against measured recognition and publishes the original approved caption wording.

- `production-timeline` consumes the resolved speech and measured caption groups through its existing reference path while preserving independent acoustic checks.

## Impact

The existing pronunciation panel, typed read/set/revoke operations, decision storage, synthesis plans, alignment and caption reconciliation, and downstream freshness checks are affected. The change uses the configured synthesis and recognition runtimes and existing project storage. The production timeline and package consume current outputs through their existing validation contracts.
