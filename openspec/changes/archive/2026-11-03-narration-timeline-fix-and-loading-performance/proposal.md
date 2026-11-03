## Why

Confirmed existing-audio pronunciations can block production timeline generation because saving and timeline consumption bind different representations of the same original evidence. Repeated numeric validation also monopolizes backend computation, while initial project listing waits for every project's complete workflow projection, leaving the browser on “Loading projects.”

Source: [investigation and all three issues](../../../planning/issues/2026-11-01-project-list-loading-blocked-by-repeated-numeric-validation.md). Findings establish representation mismatch and excessive repeated work; they do not establish an infinite loop or complete render readiness.

## What Changes

- Carry validated original measured support and original binding duration separately from corrected captions and sample-exact playback timing, so pronunciation saving and timeline consumers independently reproduce compatible saved bindings.
- Reduce repeated canonical serialization, reference preparation, historical validation and discarded UI projection within numeric reads while preserving exact saved choice binding hashes, historical acceptance semantics and all freshness barriers; include repeated word/phrase indexing and support checks in the performance audit.
- Add a lightweight typed project-discovery route used by initial browser loading. Preserve the existing authoritative project-list API and open/select/resume projection. Show explicit workflow-pending discovery cards with an Open project action; authoritative dashboard results supply progress when available. Guard competing open/create successes and failures so older requests cannot reclaim navigation or clear newer pending work.
- Verify correctness and computation reductions with representative isolated fixtures, deterministic work counts and before/after profiles, separating cold startup, ready-server requests and accumulated journal cost; report remaining production blockers honestly.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `production-timeline`: Separate original pronunciation evidence identity from effective caption and playback representations while preserving current authority and acoustic safety checks.
- `numeric-speech-normalization`: Require compatible, operation-scoped validation reuse with unchanged saved hashes, historical semantics and freshness checks, plus a compact current-authority read.
- `local-frontend-backend-shell`: Make initial discovery independent of domain readiness and explicitly distinguish pending discovery state from authoritative workflow progress.

## Impact

Affected areas include numeric speech service/runtime, acoustic reference preparation, timeline input contracts/adapters, backend project routes, shared shell DTOs, API client, browser state/presentation, and their integration/regression suites. The discovery API is additive; existing authoritative list and dashboard contracts remain intact. No saved choice binding format, decision migration, new runtime dependency, credential or configuration is planned. Corrected production input representations can invalidate existing pacing/acoustic cache hashes; preserve history and require explicit regeneration rather than promise universal cache compatibility. Existing source audio/raw alignment/decision history and approved package bytes remain immutable. Contextual cut review in `improve-acoustic-boundary-recovery` remains separately owned; this change does not depend on that unfinished change.
