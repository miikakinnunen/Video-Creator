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
- At this section boundary, current generation still delegates to v2 and v3
  reads deliberately block. Tasks 2.1/2.2 own v3 production and complete semantic
  recomputation/validation. A typed/serialized example is not validated proof.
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

For recognized insertions, `approvedText` is empty and no visible effective
unit is created; the removal remains in `replacements`. For recognition
omissions, no original conflict word is invented: original anchors and a
finite positive bounded gap supply support. Matched anchors never move.

## Validation and ownership

Tasks 2.1/2.2 must validate full section/word/token coverage, identity uniqueness,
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
