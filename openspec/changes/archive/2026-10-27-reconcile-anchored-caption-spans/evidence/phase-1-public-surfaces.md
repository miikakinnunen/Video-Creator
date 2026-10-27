# Phase 1 public-surface sweep

## Surface inventory and full discriminants

| Surface | Current complete contract / next consumer |
|---|---|
| `src/narration/index.ts`, `src/index.ts` | Raw schema 1; reconciliation is schema 1 with algorithm 1 or 2, or schema 2 with algorithm 3. Root exports all unit/range/anchor/conflict/proof types and ProductionSpeechTimingFailure. Unknown/mixed versions block. |
| `EffectiveCaptionUnit` | kind measured-word (basis original, reviewed-equivalence, legacy-correction) or replacement-span (spanId). Common support/ranges/IDs are source-relative. No synthetic measured word for a span. |
| `AnchoredCaptionReplacement` | supportBasis measured-words or anchor-gap; position interior, sentence-start or sentence-end; optional independently validated sentenceEnvelope. Empty approvedText is removal audit only. |
| `SpeechTimingCorrection` | basis exact-spelling, reviewed-spelling, sentence-start, interior, sentence-end; individual original measured word and original context IDs. |
| `script-word-reconciliation.ts` | producer/reader results resolved or blocked; resolved timing/word-compatible segments and optional explicit effectiveSegments; blocked issues have optional segmentId/conflict plus message. Explicit producer v3; v1/v2 dispatch frozen on read. |
| `anchored-caption-correspondence.ts` | matched groups or blocked original indices/reason/optional passage ends/context. Group kinds original, reviewed-equivalence, replacement. No I/O or corrected-anchor input. |
| `production-speech-timing-service.ts` | generate statuses generated/blocked; readiness ready/stale/blocked; explicit alignmentMode generate/reuse-current (omitted means generate). New effectiveCaptionSegments is explicit units; old effectiveSegments remains measured-word-compatible. |
| ProductionSpeechTimingIssueCode | missing-audio, mock-audio-not-renderable, legacy-metadata-audio, alignment-failed, missing-timing, caption-correspondence-unresolved, caption-storage-failed, unsupported-schema-version, malformed-field, malformed-confidence, invalid-time-range, stale-audio. |
| ProductionSpeechTimingFailure | schemaVersion 1; projectId, rawTimingHash, approvedTextHash, createdAt and ordered issues; failure archive is inspectable evidence, not caption readiness or acoustic authority. |
| ProductionSpeechTimingStore | readCurrent/writeCurrent; optional readRaw/writeRaw/readFailure/writeFailure. writeFailure(input, undefined) clears active failure while default startup retains prior history. Reader may accept optional rawStore; default service shares the full store. |
| `speech-timing.ts` | Structural reusable-raw validation independent of caption proof; validation result valid true/false. Hash/serialize preserve ordered proof arrays and ignore transient timing timestamps. Frozen legacy policy source unchanged. |
| `caption-formatter.ts` | Input legacy measured segments or explicit effective segments. Results formatted/failed; issue codes missing-word-timing, word-too-long, timing-limits-unsatisfied; optional exact replacement support evidence. Whole units constrain timed grouping; whitespace words constrain display lines/soft scoring. |
| FormattedCaptionCue / subtitle-export-bundle | Optional unitIds/sourceWordIds/replacementSpanIds on v3 cues. Bundle generated/failed; same final serialized cue clock and text for JSON/SRT/VTT; full correction proof added by source service. Existing bundle issue codes cue-outside-audio, cue-order-invalid, timing-limits-unsatisfied. |
| `narration-subtitle-service.ts`, `narration-state.ts` | Existing captionFormattingIssues property now also carries correspondence/storage codes; optional conflict and span support survive source persistence. Success clears failures. No read-time migration or automatic retry/inference. |
| `source-caption-publication.ts` | Schema 1, statuses pending/failed/complete, sourceBinding/sourceTimingHash/issues. Pending/failed blocks readiness, stale source binding invalidates the old barrier, success replaces it. Partial member writes never replace the active rich file. |
| `speech-alignment-adapter.ts` | Adapter aligned/failed. Issue code set remains alignment-subprocess-failed, alignment-model-failed, alignment-response-invalid, alignment-low-confidence, alignment-text-diverged (legacy type retained; lexical gate no longer emits it). Recovery retry-alignment, verify-alignment-runtime, review-approved-text. Lexical eligibility is now the reconciler's responsibility. |
| `src/backend/start.ts` | Existing default productionTiming service/store injected into narration and timeline. Same existing timing route/command/client; no new operator action or inference runtime. Raw and failure storage are implemented here. |

NarrationValidationIssueCode complete current values (two new source codes,
existing consumer union must remain exhaustive when handling them):

`missing-script-approval`, `stale-script-approval`, `invalid-script-approval`, `superseded-script-approval`, `provider-not-configured`, `narration-python-missing`, `narration-package-missing`, `kokoro-model-missing`, `kokoro-voices-missing`, `kokoro-voice-missing`, `alignment-model-missing`, `language-tooling-missing`, `ffprobe-missing`, `runtime-verification-failed`, `provider-generation-failed`, `unknown-segment`, `mock-audio-not-renderable`, `legacy-metadata-audio`, `missing-audio`, `missing-timing`, `missing-export`, `caption-timing-unsatisfied`, `caption-correspondence-unresolved`, `caption-storage-failed`, `unsupported-schema-version`, `malformed-field`.

## Carry-forward conventions that types alone cannot enforce

- Raw/audio IDs, text, confidence, samples and measured endpoints remain original.
  Unit IDs are not measured word IDs. A replacement has no internal timestamp or
  independent acoustic boundary evidence. Never synthesize one to satisfy a word
  consumer; tasks 3.1–3.3 own those adaptations.
- A measured-word-compatible result is insufficient for a v3 span consumer even
  though it compiles. Consume effectiveCaptionSegments (service) or explicit
  effectiveSegments (pure result/envelope); preserve original support and whole
  approved-token coverage through the pause map.
- Validate current source proof before reading units. Serialization/hash alone
  does not validate correspondence. Read paths never write/migrate; only explicit
  generation/refresh creates policy successors and normal downstream invalidation.
- Corrected tokens never establish a new span's anchors. Frozen v2 validation may
  retain an individually supported existing family; it does not justify chaining
  corrections or inventing independently measured span-internal words.
- Full publication validity uses the final exported millisecond clock, existing
  20 CPS/line/duration/gap/synchronization constraints and the shared allocator.
  Whole spans may wrap lines but may not be timed-split. Source export IDs and
  proof must survive paced publication; Phase 2 owns verification.
- No cached refresh invokes inference or rewrites narration. Valid raw timing may
  exist while captions are blocked. Stored failure text is not proof; current raw
  and approved source bindings are recomputed.
- Immutable caption/timing/diagnostic/package history stays intact. A pending or
  failed publication barrier must never be ignored or manually cleared to claim
  readiness; successful current refresh supersedes it. Physical source changes
  invalidate readiness and stale diagnostics must not authorize recovery success.
- Accepted replacements still need non-blocking listening/inspection details in
  Phase 2. Current source success does not establish spoken accuracy or downstream
  readiness. Distinguish model/runtime/confidence, lexical, formatting and cut
  failures rather than recommending script edits for recognition mistakes.

## Exact runtime/storage values

- `artifacts/narration/speech-alignment-raw.json`: reusable original recognition.
- `artifacts/narration/speech-timing.json`: current validated timing.
- `artifacts/narration/speech-caption-failure.json`: source-bound failure, or null.
- `artifacts/narration/correspondence-history/`: immutable prior failure documents.
- `artifacts/narration/timing-history/`: immutable prior timing documents.
- `artifacts/narration/caption-publication.json`: publication barrier.
- `artifacts/narration/subtitles.json` and `.partial`: atomic rich publication.
- `artifacts/narration/versions/v<N>/`: successful caption/state history.
- Existing POST `/api/projects/:projectId/narration/timing`, JSON alignmentMode
  generate/reuse-current, action generate-timing. Normal startup remains the DI
  owner; no additional model, provider, env var, route or credential is introduced.

## Design divergence and implementation choices

- Effective service units use a new effectiveCaptionSegments field to retain the
  old word-shaped effectiveSegments contract; the pure/envelope field remains
  effectiveSegments. This avoids a silent structural reinterpretation.
- Individually supported spelling corrections retain original measured punctuation
  and frozen-v2-validated mappings. New bundled repairs use exact approved surface
  ranges and original matching; they cannot use corrected anchors. Exact legacy
  phrase-only alignment still exists without fabricated v3 word measurements.
- Additional original anchors within the prescribed windows resolve repeated
  nearest-four context. Bounds remain four conflict tokens/three support seconds;
  section correspondence also has an explicit 2,000,000-cell resource guard.
- Durable source failure/pending barriers use new internal source-bound documents
  plus the existing historical captionFormattingIssues field with distinct codes,
  providing interrupted-write recovery without a narration schema migration.
- No product-policy divergence: raw clocks, legacy reader semantics, publication
  limits, no inference on refresh, original-anchor authority and downstream acoustic
  independence remain binding. Phase 2 integration is intentionally unfinished.

## Integration and configuration audit

No formal blocked-by change exists. Shipped narration/alignment/formatting/store,
HTTP/command and approval/workspace operations are consumed for source publication.
No new external capability is intentionally hidden. Source internal raw/failure
storage is optional only for backward-compatible injected stores; default startup
implements all methods. Existing pinned Python/faster-whisper/Kokoro/FFmpeg/model
setup remains in docs/narration-runtime.md; no new download or credentials.

The new writable cache/history/barrier requirement has actionable read/write
recovery and documented paths. Default source write-failure/restart tests verify
blocked readiness and cached retry. Existing adapter cases verify model/runtime/
confidence failures independently. All runtime tests used disposable roots.

Phase 2 consumers remain exact owners: ICL-2/PIL-51 tasks 3.1–3.4 and 4.3–4.4;
ICL-3/PIL-52 tasks 4.1–4.2 and 4.5; ICL-4/PIL-53 tasks 3.4 and 4.3–4.5 for
remaining package/source-history/full acceptance. Sibling PIL-45–49 remain Open
with their existing owners; no prerequisite or closure is inferred from overlap.
Unrelated deferrals PIL-6/36/37 are unchanged. Source ICL-1/PIL-50 is now Closed under the passing full phase gate and six-item
source review in [phase evidence](phase-1.md#phase-gate).

## Historical failed gate qualification

The first full Phase 1 gate failed (29 tests, 11 files); see
[exact failure map and current task owner](phase-1.md#phase-gate-failed).
That historical checkpoint reopened task 2.5. The source compatibility and
missing-audio findings are now repaired, with the current passing gate and
source closure recorded under [Phase gate](phase-1.md#phase-gate).


## Recovery audit additions

Task 2.5 repairs preserve all listed discriminants and exact runtime paths.
A separately measured nonlexical token remains a measured-word/original unit
with its actual measured ID/time, an exact UTF-16 character range and an empty
lexical token interval. It never supplies anchors. Correspondence sees lexical
measured words only; the v3 producer retains exact approved nonlexical gap units
in source order. Unsupported nonlexical placement blocks rather than throwing
or inventing timing. Complete current conventions are in
[v3 contract](v3-contract.md#fields-and-invariants).

Timing readiness now returns blocked/missing-audio with the affected segment
when content hashing cannot read its source; the default stage retains the
independent pacing-media-invalid result. No new issue/status or operator action.
The shared injected caption fixture now honors writeCurrent/readCurrent and
current approval. Production live source checks and optional raw/failure store
compatibility remain unchanged. Formatter/provenance/publication constraints
are unchanged; exact legacy cue fields and new provenance have separate proof.

The previous failed-gate qualification is historical. Current repaired proof:
[task 2.5 recovery](phase-1.md#task-25-recovery); the historical [recovery gate](phase-1.md#phase-gate-recovery-failed) failed on
one premature mounted primary-action lookup. Awaiting the public parent link
retains its exact name/href and the complete mounted recovery flow; the current
[full phase gate](phase-1.md#phase-gate) passes and source ICL-1/PIL-50 is Closed. No Phase 2 compatibility claim follows
from source publication or current legacy pacing passes.


## Exact source pointers for Phase 2

- `src/narration/index.ts:227`: effective-unit support and source-relative ranges;
  `:241` measured-word, `:249` replacement-span, `:293` schema-2/algorithm-3
  envelope, `:305` legacy/current reconciliation union.
- `src/narration/production-speech-timing-service.ts:88` and `:93`:
  explicit `effectiveCaptionSegments` versus word-shaped `effectiveSegments`.
  `:55` durable `ProductionSpeechTimingFailure`.
- `src/narration/narration-subtitle-service.ts:697`: source formatting selects
  explicit units first; `:755` and `:762`: exact artifact registration IDs
  `narration-speech-timing` and `narration-subtitles-rich`.
- `src/narration/source-caption-publication.ts:10`: publication barrier path.
- `src/backend/start.ts:334`, `:342`, `:351`, `:368`: diagnostic, diagnostic
  history, raw cache and timing history paths/default storage ownership.
- `src/backend/server.ts:581`: timing route;
  `src/shared/shell-contracts.ts:608`: complete optional mode values;
  `src/frontend/api-client.ts:339`: client forwarding. Existing operator
  projection remains separate from child-local mutation feedback; mounted
  assertions await the parent refresh through its public link.

Source symbols retain UTF-16 offsets including surrogate pairs, real measured
IDs and finite source support, with zero lexical token width. They provide no
anchor authority. Read-only hashes and type compatibility cannot establish
production semantic/acoustic compatibility; tasks 3.1–3.3 own that proof.
