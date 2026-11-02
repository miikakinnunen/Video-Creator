## Why

Numeric display text is not a reliable spoken reference: `12`, `1989` and `12.5%` can reach a letters-only acoustic model without their pronunciation. Handling only script/recognition pairs where one side already spells out the number leaves ordinary digit-written scripts and existing recordings blocked.

## What Changes

- Add one versioned English numeric speech-normalization authority shared by narration, script/recognition correspondence and acoustic verification. Parse complete expressions, preserve display text, and distinguish quantities, ordinals, years, decimals, percentages, money, dates and digit sequences.
- For new narration, select a documented default reading or request a pronunciation choice before synthesis, send resolved spoken text to TTS and save the exact speech plan bound to verified audio. Digit-only inputs such as `12` and `1989` no longer depend on recognition spelling them out.
- For existing recordings, reuse validated spoken counterparts/provenance first; otherwise evaluate a bounded set of equivalent readings against unchanged audio. Accept automatic selection only under a separately evaluated lexical-disambiguation policy, and provide an in-app listen/select/enter/save/revoke flow when unresolved.
- Store pronunciation choices separately from script display and cut decisions. Require exact expression identity, semantic equivalence, source/revision guards, immutable history and correct invalidation. A pronunciation choice cannot change numeric meaning, invent timing or authorize an unsafe cut.
- Use the same resolved groups and policy identities in acoustic requests, expected-evidence validation, caches, caption correspondence and production freshness. Preserve original measured support and historical packages.
- Verify new and existing narration paths, typed service/command/HTTP/client/UI reachability, restart/races, setup failures and real-worker positive/negative acceptance beyond the Story of Jesus fixture.

## Capabilities

### New Capabilities

- `numeric-speech-normalization`: contextual numeric parsing, finite reading policy, persisted speech plans, existing-audio pronunciation resolution and source-bound choice lifecycle.

### Modified Capabilities

- `narration-subtitle-pipeline`: TTS receives resolved speech text with audio-bound provenance; reconciliation shares complete numeric semantics while captions retain approved display wording and original support.
- `production-timeline`: consumes shared numeric resolution, evaluates bounded existing-audio reading candidates, binds pronunciation authority into freshness and preserves cut-safety requirements.
- `local-frontend-backend-shell`: normal startup/routes/commands expose pronunciation review and contained audio preview; Narration supports new-audio choices and existing-recording recovery without script rewrites.

## Impact

Changes affect shared numeric/lexical policy, narration provider requests and provenance/state validation, reconciliation/effective units, acoustic context/provider/worker/evidence, timeline freshness, local persistence, public commands, typed HTTP/client contracts and Narration UI. English is the explicit initial policy; other locales and unsupported notation receive precise recovery. Existing pinned TTS/acoustic/runtime/FFmpeg dependencies remain; no new model, credential, external service or download is planned.

The change grows from a reference-only repair into a shared numeric speech workflow. Existing task IDs and Open ledger IDs are retained and extended. It remains an independently implementable prerequisite for numeric authority consumed by `improve-acoustic-boundary-recovery`; that sibling owns contextual cut-confidence calibration and cut review. Numeric pronunciation review/preview is owned here and cannot depend on those unimplemented controls. Both overlapping deltas must be rebased before archive.

Context: [numeric blocker](../../../../planning/issues/2026-10-27-numeric-acoustic-reference-blocker.md) and the current shared lexical authority. This is application planning; no operator project is modified.
