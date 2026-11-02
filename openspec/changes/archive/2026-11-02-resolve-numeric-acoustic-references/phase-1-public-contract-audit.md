# Phase 1 public contracts and integration audit

The phase implements pure semantics, intent plans and injected-input reference
consumers. Runtime production provenance, current-format writes, storage and
operator reachability remain Phase 2. Final suite/build outcomes are recorded in
[phase evidence](evidence/phase-1.md#phase-gate); this inventory alone is not a gate.

## Complete discriminants and fields

### Numeric semantics

`src/shared/numeric-speech.ts` exports `parseNumericSpeech(text, options)` and the
types below. Policy is exactly `english-numeric-speech-v1`; English conventions
use literal tables and integer arithmetic. No locale/environment option exists.

- `NumericSign`: `none | minus | plus`.
- `NumericCurrency`: `USD | EUR | GBP | JPY`.
- `NumericMeaning.kind`: `cardinal | ordinal | year | decimal | percentage | money | date | digits`.
  Cardinal/ordinal/year carry `integer` and `sign`; decimal/percentage also carry
  exact `fraction`; money carries `currency`, exact `fraction` and sign; date
  carries four-digit `year` plus two-digit `month`/`day`; digits carry the exact
  `digits` sequence. Numeric strings never become float identities.
- `NumericInterpretation.numberMode`: `cardinal | year | digits`; `dateOrder`:
  `month-day | day-month`; optional explicit `currency` uses the currency union.
  Every interpretation targets an exact original `range`.
- `NumericExpression.status`: `parsed | unsupported | choice-required`.
  Every expression has `expressionId`, original `text`, UTF-16 `range` and lexical
  `tokenRange`, both half-open `start`/`end`. Parsed expressions carry `meaning`,
  ordered `readings` and `defaultReadingId`; unsupported carries
  `numeric-expression-unsupported`/`reason`; choice-required carries
  `numeric-pronunciation-required`/`reason`/`interpretationChoices`.
- `NumericReading` carries `readingId`, `spokenText`, optional `interpretation`;
  `selectionReason` is `cardinal-default | year-context | digit-sequence |
  explicit-interpretation | ordinal | decimal-precision | percentage | currency |
  calendar-date`. These establish intent only.

Limits are 999999999999 absolute cardinal, six decimal fractional digits,
64 UTF-16 units of notation and 512 of complete spoken expressions/readings, with
at most eight readings. Current finite families produce fewer than eight. A
64-digit sequence is distinct from a cardinal and does not inherit its value cap.
Grouped quantities and quantity/unit contexts cannot be reinterpreted as year/
digits. Ordinary spoken quantities after `in`/`since`/`during` remain quantities.
Currency/date ambiguity has no default. Unsupported complete syntax cannot be
salvaged by stripping a prefix, sign, unit, fraction or suffix.

### Lexical and original ranges

`src/shared/speech-lexical-equivalence.ts` retains the omitted-policy branch
unchanged. `numericPolicy: "english-numeric-speech-v1"` explicitly opts into the
new parser. `PacingLexicalCorrespondence.status` remains `matched | blocked`;
matched `units` carry original `from`, `to`, `endsGroup`, and blocked results carry
`approvedIndex`/`observedUnit`. Protected approved edges remain indivisible.
`speechLexicalSpans` in `src/shared/speech-lexical-spans.ts` retains original UTF-16
combining-mark ranges while normalizing only token content. New provenance
readers must not silently opt historical algorithms 1–3 into a new grammar.

Expression IDs currently encode `[policy, sourceId, completeSourceText, start, end]`
as opaque JSON strings; reading IDs encode policy/meaning/wording/interpretation.
They bind occurrence identity and must never be matched by displayed value alone.
Before external transport and first persisted writes, Phase 2's interface checkpoint
must settle bounded public-ID representation/mapping: passing full source-bearing
IDs directly in preview query strings can exceed transport limits. Owner: 3.1's
authority contract plus 4.2/4.6 transport/preview work under ICL-6/PIL-55. No new
ID format is silently chosen or persisted by this phase.

### Pure synthesis plans

`src/narration/numeric-speech-plan.ts` exports `composeNumericSpeechPlan(input)`
and `validateNumericReading(expression, customText, interpretation?)`.

- Plan input: `segmentId`, `displayText`, existing
  `NarrationScriptApprovalMetadata`, `documentRevision`, optional normalized
  new-synthesis `choices`. Choice fields are `choiceId`, positive `revision`, exact
  `expressionId`, exactly one `readingId`/`customText` and optional interpretation.
- `NumericReadingValidation.status`: `valid | blocked`. Valid carries exact
  `spokenText`, selected `meaning`, optional interpretation; blocked carries code
  `numeric-pronunciation-required | numeric-expression-unsupported |
  numeric-semantic-conflict | numeric-choice-stale` and message.
- `NumericSpeechPlanResult.status`: `resolved | blocked`. Resolved carries a
  `NumericSpeechPlan`; blocked carries `issues` with actual segment/expression/
  range when known. No partial plan is returned.
- Plan fields: `schemaVersion: 1`, `policy`, `segmentId`, `scriptApproval`,
  `documentRevision`, `displayText`, `displayTextHash`, `spokenText`,
  `spokenTextHash`, `sourceMap`, `planHash`. Hashes bind the complete snapshot;
  `planHash` excludes itself. Source-map fields: `expressionId`, `displayRange`,
  `spokenRange`, `spokenText`, selected `meaning`, `selectionReason` of
  `default | selected | custom`, optional reading/interpretation/choice identity.

Surrounding source slices are copied verbatim. Return values copy caller-owned
approval/interpretation/meaning objects. This plan is not proof of actual spoken
audio or verified approval; the normal source/approval reader and atomic audio
producer remain owners. Normalized choices are not the persisted history schema.
Phase 2 must validate exact source revisions and audio/provider identity instead
of treating a pure hash as independently verified provenance.

### Acoustic reference groups

`src/timeline/numeric-acoustic-references.ts` exports
`resolveAcousticReferenceGroups(AcousticReferenceInput)` under
`numeric-acoustic-reference-v1`.

- Input: one `segmentId`, complete `approvedText`, `inputAudioHash`,
  `rawTimingHash`, `durationSeconds`, original `sourceWords`, validated `groups`,
  optional normalized `authorities` and `candidateEvidence`.
- Group `supportKind`: `measured | approved-gap | removed` (omitted means measured).
  Every group retains unique `groupId`, unchanged `displayText`, original
  `approvedRange`, complete `sourceWordIds`/`sourcePhraseIds` and outer native
  `startSeconds`/`endSeconds`. Positive approved gaps require existing proof and
  cannot overlap measured words. Removed recognition remains acoustic material.
- `NumericAcousticAuthority.kind`: `speech-plan | existing-audio-choice`.
  Both carry `schemaVersion: 1`, normalization policy, `expressionId`, current
  `bindingHash`, `authorityId`, exact `spokenText` and optional interpretation.
  Existing-audio choice also requires positive `revision` and
  `listeningConfirmed: true`. Pending new-synthesis intent is not authority here.
- Result status: `resolved | blocked`. Resolved includes policy, complete ordered
  groups and `authorityHash`. Groups add `segmentId`, `bindingHash`, `spokenText`,
  model `referenceText`, and `selections` with expression ID, wording, authority
  inputs and provenance `counterpart | speech-plan | existing-audio-choice`.
  Blocked issue code: `numeric-pronunciation-required |
  numeric-expression-unsupported | numeric-semantic-conflict | numeric-choice-stale`.
  Issues preserve actual segment/group/expression/range/binding/IDs/support;
  they invent no scene attribution or internal timestamps.

Conflicting current authorities or established counterparts block irrespective
of precedence. Neither explicit pronunciation nor a model score changes measured
support, numeric meaning, confidence or cut authority. The input authorities are
normalized reader outputs, not arbitrary client assertions or persisted validators.

`src/timeline/timeline-acoustic-reference-groups.ts` exports
`resolveTimelineAcousticReferenceGroups(inputs)` and `NumericAcousticReferenceError`.
The adapter validates current effective coverage, preserves removals/gaps and
uses complete numeric ranges for legacy groups (including leading/trailing symbols).
Both `createSpeechEdgeContexts` and `sceneSpeechEdgeReference` consume its result.
Context construction retains structured errors; expected lookup returns undefined
when global resolution blocks. Existing boundary adjacency/outer-support guards
remain in place and do not split a reference group.

`ProductionTimelineCurrentInputs` adds optional per-segment records
`numericSpeechAuthorities` and `numericSpeechCandidateEvidence`. These are injected
handoffs only. Normal source readers do not populate them yet. Phase 2 must bind
their identities through evidence/context/cache/readiness before ready shortcuts;
merely adding the optional fields does not prove that wiring.

### Candidate evidence and eligibility

`src/timeline/numeric-candidate-policy.ts` exports `numericCandidatePolicy` and
`evaluateNumericCandidateEvidence(request, evidence)`.

- Policy: `numeric-lexical-candidates-v1`; minimum mean `.95`, minimum character
  `.8`, minimum competitor separation `.1`, maximum crop endpoint spread `.04`
  seconds; exactly `.1`/`.18`-second crop padding and at most eight candidates.
- `NumericCandidateResult.status`: `blocked | review-required`. Blocked reason:
  `stale-or-invalid-evidence`. Review reason: `missing-competition |
  insufficient-absolute-support | insufficient-separation | crop-disagreement |
  unqualified-family`. There is no selected/success variant.
- All eight automatic family eligibilities are absent: the frozen
  `eligibleFamilies` array is empty. The actual 12 probe fails absolute/crop
  criteria, and all families lack sufficient independent qualification data.
  `evidence/numeric-candidate-evaluation.json` records the measured scores and
  limitations; highest mean or a successful forced path is never acceptance.

Evidence carries expression/binding/policy and complete candidate readings with
two native crop intervals and full per-character probabilities. The resolver
checks the exact complete current reading set before using review reasons. Worker/
audio identity validation remains the production adapter's job (3.1). No implicit
candidate execution is added to timeline generation; unqualified families use the
owned manual review path, not a hidden fallback or ownerless deferral.

## Current versions and deferred runtime ownership

Phase 1 writes no project artifacts in the new production formats. Narration
schema 2, reconciliation schema 1/algorithms 1–2 and schema 2/algorithm 3, acoustic
evidence schema 1/algorithm 2 and pacing schema/algorithm 2 remain the implemented
formats. Allocated successors remain narration 3, reconciliation 3/4, acoustic
2/3 and pacing 3/3. The plan v1 returned here is pure intent; document/history and
audio-bound plan activation must still be implemented under the contract inventory.

Source inspection confirms `narration-subtitle-service.ts` still sends
`text: segment.text`; default startup constructs existing narration/timeline
services; no numeric service/command/route/UI is registered. API client request
methods remain GET/POST and ordinary JSON; JSON DELETE/binary preview remain
Phase 2. This is intentional verified boundary staging, not runtime completion.

Exact owners:

- ICL-1/PIL-45: normalization/reference/candidate authority implemented at pure
  boundaries; new source/evidence/correction/cache bindings 3.1, current readiness
  3.2, manual diagnostics/review 4.1–4.7, real acceptance Phase 3. Sibling contextual
  cut calibration remains `improve-acoustic-boundary-recovery`.
- ICL-2/PIL-49: reference group compatibility verified; current versioned source
  caption correspondence and canonical successors remain 3.2/3.6 and Phase 3.
- ICL-3/PIL-48: actual-source typed issues exist at context boundary; persistence,
  workflow, mounted presentation and correct next actions remain 4.1–4.7.
- ICL-4: bounded policy/extension rules and one real-worker/no-download probe
  verified; full operator setup/missing/invalid/runtime/storage docs/tests remain
  4.4 and broader independent acceptance 5.3–5.4.
- ICL-5/PIL-54: pure plan/custom validation verified; actual provider preflight
  3.4, atomic audio/request/provenance 3.5, current captions 3.6 and provider proof
  5.5 remain.
- ICL-6/PIL-55: decision/history/revision/storage/preview service 4.5–4.6,
  registration/commands/HTTP/client/UI 4.2–4.3/4.7 and real recovery proof 5.6 remain.

All relevant records remain In progress/Open. Nothing is closed or deferred by a
suite pass. Unrelated Deferred PIL-6/36/37 are not consumed. No new cross-change
obligation is ownerless, and no formal blocked-by change is declared.

## Dependency, configuration and preservation audit

No new package, credential, model, locale, environment setting, port, database,
network service or storage requirement is introduced by pure implementation.
The optional empirical script consumes existing pinned Python 3.12.13, numpy
2.2.6, ONNX Runtime 1.27.0, four SHA-256-pinned model assets and FFmpeg. The real
run verified them; an absent model-directory probe returns actionable pinned
runtime/model setup text, exit 1, with no output or download. Existing provider
missing/invalid/cache/runtime tests and setup documentation remain in the gate;
new full operator/configuration coverage is still explicitly owned by 4.4.

The source WAV was copied into an owned temporary directory, original/copy hashes
were verified before/after, and the temporary directory was removed. There was
no source project, editorial, raw alignment, WAV or approved package mutation.
No backend/browser was launched for this phase; the preexisting watch server
appended `.dev-server/backend.log` on source changes. That log is left intact.

Design deviation: only the user-approved split length limits (64 notation / 512
spoken) amend the planning contract. Empty automatic eligibility and exact money
precision wording are conservative policy decisions allowed by the design. All
other deferred runtime paths retain exact current-task owners rather than being
presented as supported application capabilities.
