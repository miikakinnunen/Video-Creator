# Algorithm-3 wire contract

Approved at the Phase 1 checkpoint and concretized by task 1.3. Public types
live in `src/narration/index.ts` and are re-exported by `src/index.ts`.

## Dispatch and lifecycle

- Raw timing remains schema 1 with immutable measured segments/audio bindings.
- `SpeechTimingReconciliation` is a discriminated union: legacy schema 1 /
  algorithm 1 or 2; anchored schema 2 / algorithm 3. Mixed combinations and
  unknown versions are unsupported, with explicit refresh/upgrade recovery.
- V1 policy remains `script-word-reconciliation-v1.ts`; v2 policy is frozen in
  `script-word-reconciliation-v2.ts`. Its shared reviewed lexical helpers must
  remain unchanged; v3 correspondence changes belong in separate code.
- Historical task-1.3 checkpoint used inert v3 wire examples. Phase 1 now has
  v3 production and complete semantic recomputation through the public reader;
  the default source service uses explicit effective units. See tasks 2.1–2.5
  and the current public-surface sweep. Typed/serialized examples alone are
  never proof.
- `validateSpeechTiming` validates raw structure/audio bindings only; the
  reconciliation resolver owns proof acceptance. Do not treat successful raw
  validation or serialization as permission to consume effective units.
- Reads never migrate or write. Explicit generate/reuse-current creates a
  successor; raw/audio/source identity and publication checks belong to 2.4/2.5.

## Fields and invariants

`AnchoredSpeechTimingReconciliation` contains `schemaVersion: 2`,
`algorithmVersion: 3`, `rawTimingHash`, `approvedTextHash`, `policy`,
`corrections`, `replacements` and `effectiveSegments`. Raw timing hash excludes
the envelope and transient timestamps. Approved text hash retains ordered
`{segmentId, text}` entries. Canonical speech-timing hashing includes every
envelope/proof/unit field; arrays remain ordered. Separate legacy one-to-one
`corrections` remain inspectable and cannot stand in for bundled spans.

Policy fields are literal versioned values: `maxConflictTokens: 4`,
`maxSupportSeconds: 3`, `minimumOriginalAnchors: 4`, `anchorWindowTokens: 8`.
They are not optional config or permission to widen the accepted family.

`ApprovedCaptionRange` has half-open `tokenStart/tokenEnd` and
`characterStart/characterEnd`. Character offsets index the exact original
approved string in JavaScript UTF-16 units, before normalization. Lexical
normalization must retain a mapping back to original offsets. Boundary
punctuation has one deterministic owner; implementation in 2.2 must prove the
comma in “by, but a” appears once, with anchors' measurements untouched.

Each `EffectiveCaptionSegment` contains `segmentId`, measured
`durationSeconds` and ordered `units`. Every visible approved lexical token is
covered exactly once. Unit common fields are `unitId`, `segmentId`, `text`,
`approvedRange`, ordered `sourceWordIds/sourcePhraseIds`, and source-relative
`startSeconds/endSeconds`. A unit ID is never a synthetic measured word ID.

- `kind: measured-word` has `basis: original | reviewed-equivalence |
  legacy-correction`; original measured words, reviewed numeric/compound
  bundles and existing individually supported corrections retain their current
  presentation/measurement behavior. Bundles are indivisible where existing
  reviewed correspondence supplies only outer support.
- `kind: replacement-span` also has `spanId` pointing to the full auditable
  replacement. It contains no per-replacement-word timestamp or confidence.
  Its text and support agree with that replacement, and no consumer may split
  it into timed synthetic words.

`AnchoredCaptionReplacement` contains `spanId`, `segmentId`, `approvedRange`,
`approvedText`, `observedText`, original ordered `sourceWordIds/sourcePhraseIds`,
`beforeAnchors/afterAnchors`, `startSeconds/endSeconds`,
`supportBasis: measured-words | anchor-gap`, and
`position: interior | sentence-start | sentence-end`. Anchors contain original
`wordId/phraseId` plus approved and observed lexical indices. Sentence-edge
proof additionally carries `sentenceEnvelope` with original `sourcePhraseIds`
and measured start/end, independently validated against original evidence.

A separately measured nonlexical display token (for example an emoji) remains
an original measured-word unit at its exact approved character range, with an
empty lexical token range. Its original timing/IDs remain intact; it supplies
no lexical anchor or internal replacement support. Units remain in source order.
Only exact uniquely located approved gap text is accepted; nonlexical text inside
an indivisible correspondence group remains explicitly unsupported.

For recognized insertions, `approvedText` is empty and no visible effective
unit is created; the removal remains in `replacements`. For recognition
omissions, no original conflict word is invented: original anchors and a
finite positive bounded gap supply support. Matched anchors never move.

## Validation and ownership

Tasks 2.1/2.2 validate full section/word/token coverage, identity uniqueness,
ordering, source containment, finite positive support, nonoverlap, exact text
ranges, anchors unique in both complete original sequences, protected meaning,
policy bounds and source hashes. Persisted v3 proof must equal recomputed
decisions, rather than merely pass a hash supplied by the document itself.
The first original unresolved region owns failure; corrected text supplies no
new anchor evidence.

Task 2.3 owns effective-unit allocation/JSON/SRT/VTT and indivisible-span
failures. Tasks 2.4/2.5 own raw cache, diagnostics/history and atomic source
publication. Phase 2 tasks 3.1–3.4 consume this contract through semantic,
acoustic, paced and frozen-package paths. Tasks 4.1/4.2 expose success/recovery
to operators. V3 internal span boundaries confer no acoustic cut authority.
Sibling PIL-49 remains Open under its own new acoustic-review consumer tasks.

## Source service and recovery contract after Phase 1

The pure result's `effectiveSegments` is the explicit effective-unit stream.
The production service retains its old word-shaped `effectiveSegments` and adds
`effectiveCaptionSegments` for the explicit stream. Never confuse these fields:
word-shaped compatibility segments contain real original measurements plus
individually supported corrections; they do not represent bundled replacement
wording. The envelope's `effectiveSegments` is always explicit units.

New explicit generation/refresh uses algorithm 3, with compatible nonmutating
v1/v2 reads. Phrase-only exact legacy alignment can still be generated/read but
source formatting requires words; no v3 measurement is invented for it. Existing
individually supported corrections preserve measured punctuation/presentation and
may use frozen v2 validation to recover their already-validated correspondence;
no new span is permitted to use a corrected anchor. V3 original matching may
use more than four anchors within the eight-position windows to obtain unique
context. The work budget is 2,000,000 section grid cells including terminal edges.

New public `CaptionCorrespondenceConflict` records exact approved range/text,
observed text, original word/phrase IDs, before/after original candidate anchors,
reason and optional available source interval. Candidate failure anchors are
inspection evidence, never an accepted repair or acoustic-cut authority.

The production store optionally adds readRaw/writeRaw/readFailure/writeFailure
for compatibility with legacy injected stores. Default startup implements all:
`artifacts/narration/speech-alignment-raw.json`,
`artifacts/narration/speech-caption-failure.json` (null clears),
`artifacts/narration/correspondence-history/` and the existing current timing and
immutable `timing-history/`. `ProductionSpeechTimingFailure` schema 1 binds
projectId/rawTimingHash/approvedTextHash/createdAt/issues. Reads recompute current
raw correspondence rather than trusting stored diagnostic text as authority.
Current raw alignment is structurally/audio/source checked separately from
caption readiness, including after a failed caption attempt. Reuse never infers.

`source-caption-publication.ts` owns a schema-1 barrier with sourceBinding,
sourceTimingHash, status pending/failed/complete and issues at
`artifacts/narration/caption-publication.json`. Source binding includes script
approval, section wording/media references and per-section generatedAt.
Atomic rich writes use `subtitles.json.partial` then rename; an interrupted or
failed barrier remains blocking until successful explicit refresh. Stale barriers
after regeneration do not restore old failure authority. Failures reuse the
historical `captionFormattingIssues` property with distinct timing,
correspondence and storage codes; successful generation clears it. Source reads
check approval/audio/current timing and rich proof identity before readiness.

Formatted cues add optional unitIds/sourceWordIds/replacementSpanIds; legacy
inputs keep their old cue shape. Line wrapping can break display lines inside a
span, while allocation never creates a timed internal split. Exact span layout/
timing failures include replacementSpanId/sourceStartSeconds/sourceEndSeconds.
The same final cue list drives JSON/SRT/VTT; the source service adds full proof
to rich JSON. Source audio/measurement authority remains immutable.

Phase 2 must explicitly consume these units through semantic, acoustic, pacing,
package and operator paths. Source-route success is not downstream completion.
Full value sets and carry-forward constraints: [public sweep](phase-1-public-surfaces.md).

## Approved missing-article policy extension

Explicit generation now emits optional policy literal
`missingArticleSupport: "following-measured-word-v1"`. Absence selects frozen
pre-extension v3 behavior on read; no read upgrades proof or rewrites storage.
The marker is part of proof/hash identity. Unknown policy values or recomputed
span disagreements block. No new schema/algorithm/unit/supportBasis discriminant.
A zero-gap single missing a/an can absorb the following original independently
measured nonprotected token, using its entire original positive <=3-second support
as a replacement span. It cannot also be an outside anchor. For an article bundle only, original multi-token
measurements may be traversed within the eight-position window but supply no
independent lexical anchors. Full context/uniqueness/protected/sentence/coverage
and consumer no-internal-cut/publication constraints still apply. User accepts
caption article presence even when absent from audio; no listening approval gate.
