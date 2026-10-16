## Context

Issues 8 and 11 establish two independent caption defects: quality adaptation double-adds scene offsets to global rich cues, and narration defaults permit 24 cps against the publication limit of 20. Equal offsets leave duration unchanged, so fixing clock coordinates cannot fix reading speed. The canonical production timeline and rich exports already carry stable cue and scene identities.

## Goals / Non-Goals

**Goals:** one explicit production readability boundary, correct global quality timestamps, truthful export readiness, and application-level caption history/readiness/invalidation guarantees for future projects.
**Non-Goals:** changing the 20 cps policy, falsifying cue durations, editing frozen captions in a producer package, or changing narration/script content to hide a failure.

## Decisions

1. Extract a small dependency-neutral caption readability contract consumed by production narration defaults and publication policy. Inject effective options through existing service construction; default to 20 cps. Avoid importing the entire quality service into narration or merely copying another numeric literal. Custom formatter options must be validated against the active publication contract before a production-ready export is reported.
2. Enforce the limit on the exact exported millisecond timestamps and the analyzer's text-count convention after clipping and gap allocation. Deterministic word/punctuation splitting may use available slack without overlaps, text loss, invented speech timing, or changed canonical duration. If timing is impossible, return cue/segment-linked formatting issues including measured/required duration and upstream recovery; do not silently stretch audio or mark exports ready. Preserve prior valid export history.
3. Define rich exports as global video-clock cues. The quality adapter uses timeline membership only for scene association and passes cue start/end unchanged. Validate finite positive intervals, unique known cue mapping, canonical video bounds and the actual linked span coverage with the timeline's established tolerance; reject ambiguity or invalid evidence instead of `unlinked-scene` and offset fallbacks. Do not apply a stricter scene containment rule than the canonical allocator supports without checking boundary semantics.
4. Runtime integration tests must construct the real production adapter from registered rich-export/timeline/package evidence, not just test a copied transform. Include multiple scenes in one segment and later segments, including the issue's scene 3 and scene 15 clock examples.
5. Future project operations use the normal Narration & Subtitles, timeline and package-request boundaries. Preserve source WAV identities and approved history; unsolvable fast speech remains an actionable blocker. Live recovery of the World of Warcraft test project was cancelled by the user on 2026-10-16 and is not an acceptance condition. Any later package authoring must consume current immutable exports.

### Segment-boundary allocation

The configured safe gap applies on the global caption clock. Reserve it from available display slack in the following cue, the preceding cue, or both; use additional measured in-segment slack when needed. Display intervals may be shorter than their source word spans if all text still satisfies effective reading-speed and minimum-duration limits. Preserve word/phrase timing evidence unchanged. Do not require shifting an entire interval before its first word: that extra restriction incorrectly rejects contiguous speech with readable display slack. A boundary with no feasible allocation returns the durable timing issue.

## Risks / Trade-offs

- Rounding can push exact-limit cues above 20 → validate serialized cues, threshold-edge fixtures and conservative millisecond allocation.
- Dense speech may be impossible at current timing → surface specific unsatisfied cues and require explicit upstream remediation; policy stays fixed.
- Regeneration stales packages and approvals → existing invalidation paths and fresh request identity tests.

## Migration Plan

No automatic rewrites of historical captions/reports. New generation uses the shared limit, and assessment of current evidence uses correct global times. Explicit current-project regeneration produces new export/timeline registrations; older package/report histories remain readable. Rollback code does not reactivate stale identities.

## Integration and dependency audits

No declared blocking change. Uses all relevant existing operations: narration preview/generation/regeneration, timing generation, export/readiness, timeline generation/read/validation, package request preparation, and quality input/assessment. Existing audio generation stays unchanged and available; no test-project repair is required. PIL-31 owns application production injection, adapter mapping and upstream readiness/history/invalidation guarantees. Existing narration tool checks/setup from PIL-7 remain valid; no new runtime provider, env var or binary. Caption-contract closure requires application formatter, adapter and readiness/history/invalidation evidence; it does not require audio mastering or visual remediation of the existing video.

## Open Questions

No live test-project timing repair is required. Future speech that cannot fit the unchanged policy must retain actionable blocked behavior; editorial or audio changes are not authorized by this change.


## Approved apply-time persistence decision

Task 2.3 reveals a major seam not fixed by the original design: formatting failures currently return only a transient response, while `readReadiness` and `readStage` consume the previous successful state. The service also overwrites stable rich/SRT/VTT paths and keeps version metadata rather than complete historical export bytes. Returning better diagnostics alone cannot establish truthful current readiness or preserved prior export history.

Public-service diagnostic probe confirmed the gap: normal generation → `generated`, export → `exported`, change injected speed from 20 to 1 cps → generation `blocked`, then `readReadiness` → `ready`. The probe used the change's real workspace/narration/timing fixture with injected alignment, cleaned its temporary workspace, and changed no production project. This is diagnostic evidence, not a completed task 2.3 test.

Approved contract (user confirmed “ok do that” after explanation):
- Add optional `captionFormattingIssues` to the current narration state (existing schema version; absent means no recorded formatting failure). Reuse the narration issue shape, adding `cueId`, `measuredDurationSeconds` and `requiredDurationSeconds`, plus existing `segmentId` and `remediation`; add stable issue code `caption-timing-unsatisfied`. Validate the optional field when reading persisted state.
- A failed production formatting/export attempt records these issues durably and blocks readiness/export/preflight and stage readiness, including after service restart. It preserves previous source text, WAV references/durations and successful export bytes. A successful regeneration clears the failure evidence.
- Before replacing a successful caption state/export, snapshot its full state and available rich/SRT/VTT bytes under `artifacts/narration/versions/v<version>/`. Do not register historical snapshots as current input. Keep existing active artifact paths and upstream hash-based invalidation.
- Tests exercise the real narration service/workspace, failure after a successful export, restart/readiness, historical bytes and successful recovery; no new provider or external configuration. Live-project regeneration was subsequently removed from scope by the user on 2026-10-16.

Alternative: a separately registered caption-failure artifact, with explicit freshness binding to narration/options and its own cleanup/invalidation lifecycle. This expands the runtime wiring and is not recommended for this change.

Approval recorded before task 2.3 implementation, per openspec-apply-change interface-readiness guidance. Failure records withdraw current cue/export registrations; retained bytes and version snapshots are history, and successful regeneration clears the failure.
