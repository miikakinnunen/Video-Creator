## Context

Issues 8 and 11 establish two independent caption defects: quality adaptation double-adds scene offsets to global rich cues, and narration defaults permit 24 cps against the publication limit of 20. Equal offsets leave duration unchanged, so fixing clock coordinates cannot fix reading speed. The canonical production timeline and rich exports already carry stable cue and scene identities.

## Goals / Non-Goals

**Goals:** one explicit production readability boundary, correct global quality timestamps, truthful export readiness, and a regenerated current caption/timeline/request chain.
**Non-Goals:** changing the 20 cps policy, falsifying cue durations, editing frozen captions in a producer package, or changing narration/script content to hide a failure.

## Decisions

1. Extract a small dependency-neutral caption readability contract consumed by production narration defaults and publication policy. Inject effective options through existing service construction; default to 20 cps. Avoid importing the entire quality service into narration or merely copying another numeric literal. Custom formatter options must be validated against the active publication contract before a production-ready export is reported.
2. Enforce the limit on the exact exported millisecond timestamps and the analyzer's text-count convention after clipping and gap allocation. Deterministic word/punctuation splitting may use available slack without overlaps, text loss, invented speech timing, or changed canonical duration. If timing is impossible, return cue/segment-linked formatting issues including measured/required duration and upstream recovery; do not silently stretch audio or mark exports ready. Preserve prior valid export history.
3. Define rich exports as global video-clock cues. The quality adapter uses timeline membership only for scene association and passes cue start/end unchanged. Validate finite positive intervals, unique known cue mapping, canonical video bounds and the actual linked span coverage with the timeline's established tolerance; reject ambiguity or invalid evidence instead of `unlinked-scene` and offset fallbacks. Do not apply a stricter scene containment rule than the canonical allocator supports without checking boundary semantics.
4. Runtime integration tests must construct the real production adapter from registered rich-export/timeline/package evidence, not just test a copied transform. Include multiple scenes in one segment and later segments, including the issue's scene 3 and scene 15 clock examples.
5. Apply-time current-project repair uses Narration & Subtitles operations to regenerate/export captions, regenerate the canonical timeline, and prepare a fresh package request. Preserve six source WAV identities and approved editorial history. Unsolvable fast speech is a real actionable blocker, never closed as a policy pass. Any later package authoring must consume the new immutable exports; a producer cannot edit them.

## Risks / Trade-offs

- Rounding can push exact-limit cues above 20 → validate serialized cues, threshold-edge fixtures and conservative millisecond allocation.
- Dense speech may be impossible at current timing → surface specific unsatisfied cues and require explicit upstream remediation; policy stays fixed.
- Regeneration stales packages and approvals → existing invalidation paths and fresh request identity tests.

## Migration Plan

No automatic rewrites of historical captions/reports. New generation uses the shared limit, and assessment of current evidence uses correct global times. Explicit current-project regeneration produces new export/timeline registrations; older package/report histories remain readable. Rollback code does not reactivate stale identities.

## Integration and dependency audits

No declared blocking change. Uses all relevant existing operations: narration preview/generation/regeneration, timing generation, export/readiness, timeline generation/read/validation, package request preparation, and quality input/assessment. Existing audio generation stays unchanged and available; project repair needs caption operations rather than TTS replacement. PIL-31 owns production injection, adapter mapping and upstream invalidation/request closure. Existing narration tool checks/setup from PIL-7 remain valid; no new runtime provider, env var or binary. Caption-contract closure requires its own formatter, adapter and refreshed-input evidence; it does not require audio mastering or visual remediation of the existing video.

## Open Questions

Whether the 47 current fast cues can be repaired within existing timing is determined by formatter evidence during apply. The proposal includes truthful blocked behavior and does not pre-authorize editorial or audio regeneration.

