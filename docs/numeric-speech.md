# Numeric speech authority

The shared parser in `src/shared/numeric-speech.ts` owns complete English numeric
semantics under `english-numeric-speech-v1`. Original notation and UTF-16/token
ranges survive normalization. Meanings use digit strings with explicit sign,
fraction, currency, calendar date or digit sequence; they never use floating-point
comparison. Original measured word/phrase IDs and outer support stay indivisible.

Current implementation is a pure parser/reading policy and acoustic reference boundary. Durable
speech plans, synthesis preflight, saved pronunciation operations and mounted
controls remain in the change's Phase 2. Pure speech-plan composition and custom
reading validation are available; this page does not advertise the pending paths
as available application features.

| Family | Semantic protection |
| --- | --- |
| Cardinal | Absolute value through 999999999999; valid English integer grouping |
| Ordinal | Correct suffix and ordinal meaning, distinct from cardinal |
| Year | Special year interpretation 1000–2099; quantity context stays cardinal |
| Decimal | Explicit sign and up to six fractional digits, including trailing zeroes |
| Percentage | Complete decimal/integer plus percent unit |
| Money | USD/EUR/GBP/JPY; valid minor precision; bare dollar/yen symbols require interpretation |
| Date | Valid calendar date; slash ordering requires explicit interpretation |
| Digits | Original sequence/order and leading zeroes, distinct from quantity |

Numeric notation is limited to 64 UTF-16 code units. Complete spoken expressions
and candidate/custom readings are limited to 512 on either correspondence side;
the candidate cap is eight. An oversized or unsupported expression is rejected as
a whole. Scientific notation, fractions and unsegmented mixed identifiers are
unsupported. No OS locale supplies currency, decimal or date interpretation.

`matchPacingLexicalUnits` selects these semantics only with explicit `numericPolicy`.
Its omitted-policy branch remains the recorded legacy authority. Existing
reconciliation algorithms 1–3 must keep their historical validation semantics;
future explicit refresh writes the separately versioned successor.

`resolveAcousticReferenceGroups` validates complete source ownership and established
spoken counterparts or normalized source-bound plan/listening-choice inputs.
`resolveTimelineAcousticReferenceGroups` supplies the same groups to request
construction and expected-reference lookup. These groups retain recognition-only
removals and existing positive approved-gap support. A default reading or a top
forced-alignment score is never historical speech evidence. No automatic candidate
family is empirically qualified yet; unresolved digit-only groups require review.
Pronunciation never changes cut-confidence, PCM, displacement or crop limits.

Parsed expressions expose a stable default reading ID and an ordered finite
reading list with selection reasons. Quantities use cardinals; explicit year
context uses year wording; unmarked four-digit 1000–2099 quantities offer year and
digit alternatives. Grouped quantities and quantity/unit contexts offer cardinal
wording and reject reinterpretation as years or digit sequences. Signed values,
ordinals, percentages and digit sequences keep their complete semantics.

Currency names and minor units use the explicit ISO interpretation. Two-digit
fractions use cents/pence (including spoken zero minor units); a one-digit money
fraction uses point/digit wording to preserve its exact decimal precision.
Calendar dates use English month names, ordinal days and bounded year wording.
These rules use integer arithmetic and literal English tables, with no OS locale.
They establish future synthesis intent; existing audio still needs established
speech evidence or listening confirmation.

`src/narration/numeric-speech-plan.ts` exports `composeNumericSpeechPlan` and
`validateNumericReading`. Plans bind the approved script snapshot, document/choice
revisions, original display hash, exact spoken request hash and each original versus
spoken range in a schema-1 plan hash. Only numeric ranges expand; surrounding
source bytes survive. Unknown, duplicate, stale or semantically invalid choices
block the entire plan. Custom words must parse to the complete selected meaning;
eligible year/digit/currency/date interpretations are explicit. Plan creation
does not call TTS, verify speech, persist provenance or authorize a cut.

## Historical candidate evaluation

`src/timeline/numeric-candidate-policy.ts` freezes `numeric-lexical-candidates-v1`:
both 0.10/0.18-second crops require mean character support at least 0.95, every
character at least 0.80, separation of at least 0.10 from each competing reading,
and start/end agreement within 0.04 seconds. Candidate sets retain complete current
reading IDs, original binding and source support, with at most eight readings.
Malformed/stale/partial evidence is blocked. These are conservative lexical gates,
not calibrated permission to accept any family or altered cut limits.

The automatic eligibility set is empty for all eight families. A historical
cardinal probe gave TWELVE the highest mean support, but one crop had minimum
character support 0.774 and its endpoint moved by 0.12 seconds between crops.
Silence and a nonnumeric clip scored poorly; this limited, single-speaker source
does not independently qualify the cardinal family or any other family. Current
results always request pronunciation review even when synthetic scores pass the
numeric criteria. Enabling a family requires a separately evaluated policy
successor with independent labels, positives, competing readings and negatives.

The [durable probe report](../openspec/changes/resolve-numeric-acoustic-references/evidence/numeric-candidate-evaluation.json)
contains source/model/runtime hashes, original support, both crop scores and label
limitations. Reproduce it with the already installed pinned runtime/model:

```sh
runtime/narration/.venv/bin/python -B tests/32_resolve-numeric-acoustic-references/evaluate-pinned-candidates.py --audio <captured-source.wav> --model-directory <installed-pinned-model-directory> --output /tmp/numeric-candidate-evaluation.json
```

The source must match the recorded Story of Jesus capture hash. The probe copies
it into disposable storage, creates a silence negative, runs the unchanged pinned
worker and verifies original/copy hashes afterward. It makes no download, TTS,
recognition, original-project write or cut decision. Install/runtime recovery is
documented in [narration-runtime.md](narration-runtime.md); the probe reports an
actionable pinned-runtime/model failure instead of substituting another model.

## Extending a family

1. Extend this parser's complete-expression grammar and semantic identity. Include
   original ranges and every protected sign/value/unit/ordinal/date/sequence edge.
   Do not add a competing numeric regex to an acoustic consumer, caption producer,
   provider adapter, frontend or custom-reading validator.
2. Add both-direction and negative examples to
   `tests/32_resolve-numeric-acoustic-references/numeric-acceptance-matrix.ts`.
   Prove behavior through parser, lexical and request/expected public boundaries.
   Data-integrity tests alone are not parser/model acceptance.
3. Extend bounded reading generation and semantic custom validation through the
   same authority. Keep synthesis intent separate from proof of existing speech.
   New candidate families require independent positive/competing/negative audio
   evaluation before automatic eligibility; otherwise retain explicit review.
4. Preserve all original group IDs/support and immutable raw/audio/display inputs.
   Test repeated occurrences, complete bundles, removals, missing articles, stale
   bindings and attempts to split a group. A reading cannot repair changed meaning.
5. Allocate a new policy identity for a semantic policy change. Bind the selected
   text/provenance/policy and source ownership in successor evidence and readiness;
   do not reinterpret stored plans, choices or legacy correction history on read.
   Verify current producer/consumer/cache/package integration before advertising
   runtime support. Keep owned unfinished integration in the change/project ledger.
