## Why

Caption generation rejects clear script-to-recognition substitutions near sentence edges because correction requires two exact words on each side. A session workaround then accepted specific names as equivalent without initially applying the approved spelling, exposing that correspondence and caption-text selection need a consistent contract.

## What Changes

- Permit isolated one-to-one corrections at sentence starts and ends using bounded, unique context available within the sentence, without a growing list of name exceptions.
- Select approved script spelling for accepted spelling substitutions; preserve measured word identities, timestamps, confidence and raw recognition separately.
- Keep numbers, negations, missing/extra words, repeated ambiguous contexts and unsafe timing blocked with precise recovery.
- Version correction decisions, support explicit refresh from cached alignment, and carry the same effective words through source captions, exports and pacing reads.
- Retain and evaluate the session's existing fixes as partial implementation, not completed acceptance.

## Capabilities

### New Capabilities

None. This extends the existing narration pipeline.

### Modified Capabilities

- `narration-subtitle-pipeline`: sentence-edge reconciliation, authoritative caption wording, correction provenance and safe explicit refresh.
- `local-frontend-backend-shell`: explicit provider-free caption refresh through the existing Narration action workflow.

## Impact

Primary files: `src/narration/script-word-reconciliation.ts`, `src/shared/speech-lexical-equivalence.ts`, `src/narration/speech-timing.ts`, narration services/types, default startup, existing timing route/client/command, timeline input readers and tests. No replacement speech engine, model download, paid service or new configuration is planned. Existing readability, clock, approval and package-history contracts remain in force.

Recommended first implementation; independent of `improve-acoustic-boundary-recovery`. That proposal owns acoustic reference conversion, cut verification and operator cut review. `add-natural-scene-pauses` was synced to canonical specs and archived on 2026-10-25 at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`. Apply must extend the synced requirements in `openspec/specs/` while preserving unaffected contracts and archived evidence.
