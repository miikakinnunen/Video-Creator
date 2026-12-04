# Numeric speech and pronunciation review

Open **Narration & Subtitles → Numeric pronunciation** to review how approved
numbers will be spoken or to confirm words in an existing recording. Script and
caption notation stays visible alongside the spoken preview. Choices belong to
one segment and exact occurrence: repeated `1989` expressions are independent.

## Supported English readings

The policy is `english-numeric-speech-v1`, using explicit English conventions.
Workstation locale does not choose currencies, decimal separators or date order.
Defaults describe a future synthesis request; they do not establish what an
existing recording says.

| Family | Example and default reading | Limits and interpretation |
| --- | --- | --- |
| Cardinals and quantities | `12 years old` → twelve years old; `10000` → ten thousand; `1250000` → one million two hundred fifty thousand | Absolute integer value through 999999999999, including supported signs and correctly grouped thousands. Quantity/unit context such as `1989 items` stays cardinal. |
| Ordinals | `21st century` → twenty first century; `100th` → one hundredth | Same integer bound; suffix must match the number. Signed ordinals and invalid suffixes such as `12st` are unsupported. |
| Years | `in 1989` → in nineteen eighty nine; `1905` with year interpretation → nineteen oh five | Special year readings cover unsigned four-digit 1000–2099. Year context selects year wording; unmarked `1989` defaults to one thousand nine hundred eighty nine with selectable year/digit alternatives. `2005` in year mode defaults to two thousand five and offers twenty oh five. |
| Explicit decades | `1960s` → nineteen sixties; `mid-1980s` → mid nineteen eighties | Preserve the complete decade and any early, mid or late qualifier. Century-less shorthand such as “the sixties” has no inferred century. Century-opening notation such as `1900s` can name a whole century and stays outside this rule. |
| Hyphenated numbers | `11-dimensional` → eleven-dimensional; `20-minute` → twenty-minute | The number and the lexical suffix must both match. Captions keep the approved compound and its original measured support. |
| Signed decimals | `-12.50` → minus twelve point five zero; `+1.2` → plus one point two | Integer bound above; one through six fractional digits. Every fractional digit and explicit sign is preserved. No rounding. |
| Percentages | `12.5%` → twelve point five percent | Integer/decimal limits above; percent is part of the meaning, so bare twelve point five is not an equivalent reading. |
| Money | `USD 12.50` → twelve dollars and fifty cents; `GBP 1.01` → one pound and one penny; `EUR 12.5` → twelve point five euros | USD/EUR/GBP accept at most two fractional digits; JPY has no fractional amounts. A one-digit fraction uses point wording; two-digit fractions offer minor-unit and point alternatives. `£` and `€` establish GBP/EUR. Bare `$` and `¥` require explicit USD/JPY confirmation. Other currencies/symbol interpretations are unsupported. |
| Calendar dates | `1989-06-04` → June fourth nineteen eighty nine; supported written month dates retain their calendar meaning | Valid four-digit calendar years 0001–9999; impossible dates and year 0000 are unsupported. `03/04/1989` requires month/day/year or day/month/year selection; invalid interpretations cannot be selected. Date years outside the special year-reading range use cardinal year wording. |
| Digit sequences | `007` → zero zero seven; explicit digit alternative for `1989` → one nine eight nine | Preserve every digit, order and leading zero. Sequence meaning differs from quantity meaning. Signs/grouped integers cannot become digit sequences; quantity/unit context cannot be reinterpreted. |

Complete numeric notation is limited to **64 UTF-16 code units**. Complete
English spoken expressions, candidate readings and custom entry are limited to
**512 UTF-16 code units**, on either correspondence side. There are at most
**eight candidate readings**. Other narration request limits still apply to the
whole segment. Oversized expressions are rejected whole, without accepting a
shorter prefix. Scientific notation (`1e3`), fractions (`1/2`), unsupported
currency/decimal syntax and unsegmented mixed identifiers (`A12`) require normal
content correction. These are not pronunciation overrides.

## Before generating new audio

1. Approve the current script through the normal workflow, then open Narration.
   Each numeric expression shows its surrounding display text, spoken preview
   and selection reason.
2. Keep the displayed default, select another eligible **Spoken reading**, or
   select **Enter equivalent spoken words** and enter a complete English reading.
   Choose **Interpretation** first for ambiguous currency/date notation. A blocked
   interpretation leaves synthesis unavailable for the requested segment/batch.
3. Use **Purpose → New synthesis intent**, then **Save pronunciation** for a
   changed choice. Custom entry is validated by the server when saved. It must
   preserve complete value, sign, precision, unit, ordinal, date or digit sequence
   under the eligible interpretation. For example, twelve cannot become thirteen,
   minus twelve cannot become twelve, and twelve percent cannot become twelve.
4. Explicitly **Generate narration** or **Regenerate <segment>**. Saved wording
   alone performs no TTS or recognition and does not replace existing audio.
   Changing intent after synthesis makes the affected narration stale and requires
   explicit regeneration. Ordinary defaults need no saved override.
5. Generate subtitle timing, export subtitles and generate the production
   timeline, then prepare/review/approve a successor package through the normal
   [production workflow](narration-runtime.md#operator-workflow-and-artifacts).

The selected provider receives the exact composed speech words, while segment
and caption display remains numeric. Verified audio stores the exact request,
plan, approved-script and provider/audio identities. This records synthesis
intent and provenance; later speech/cut verification still applies. Required
unresolved choices block the requested batch before provider execution.

## Review an existing recording

A saved audio-bound speech plan or uniquely validated spoken counterpart may
already establish wording. Historical digit-only `12`/`12` or `1989`/`1989`
without such authority requires review: **no numeric family currently qualifies
for automatic historical candidate selection**. A default or highest alignment
score does not establish the spoken reading.

The panel labels available resolved readings **Optional pronunciation override**;
there is no need to save an unchanged default. **Action required: pronunciation
review** highlights an unresolved interpretation, stale decision or current
expression-specific blocker. General recovery issues remain separate from the
individual word controls. A resolved synthesis reading does not clear a reported
recording-specific blocker.

After generating narration, older timing may need a successor that includes the
current pronunciation authority. This is a **Generate subtitle timing** step,
rather than a request to confirm every numeric word. The timing operation reuses
valid cached alignment when available and regenerates alignment where needed.

1. Open the exact expression in Narration and select **Purpose → Confirm existing
   recording**. This requires current registered audio and original measured
   timing/support. If the option or preview is unavailable, restore those source
   prerequisites; do not invent timestamps or confirm unheard audio.
2. Select the spoken reading or enter equivalent words, with any required
   interpretation. Click **Load recording preview**, play the bounded original
   clip to completion, and tick **I listened and the recording uses these words**.
   The preview includes up to one second before and after the complete target
   expression, bounded by the recording edges. Surrounding context is reduced
   near the duration/byte limits; the target itself stays complete.
   Changing wording clears confirmation. Missing/stale media or failed playback
   keeps save disabled.
3. Click **Save pronunciation**. The server checks exact source/revision/semantic
   binding again. This saves a separate retrospective decision; script approval,
   source WAV, raw recognition and historical synthesis provenance stay intact.
4. Follow the returned next step: **Refresh captions from existing alignment**
   when raw timing remains current, then export subtitles and regenerate the
   timeline. Missing/stale raw timing needs an explicit timing operation first.
   Existing-audio confirmation does not force TTS or recognition; saving never
   performs either. Other readiness blockers still apply.

Preview takes only the expression ID and binding. The server owns the registered
WAV and complete expression support; paths and timestamps are not client inputs.
Limits are **30 seconds** for the whole group and contextual clip (allowing
native-frame outward rounding of the target), **4 MiB** for the response,
**256 MiB** for the source and **4096 RIFF chunks**. Source audio must be native
PCM16 mono/stereo at **8–96 kHz**. A group above the limit blocks rather than
being truncated. The returned WAV uses outward-rounded half-open native frame
bounds including listening context; the target's original measured support and
binding remain unchanged. It creates no internal measured word boundary or cut permission.

If the recording actually says a different value/sign/unit/date, pronunciation
review cannot repair it. Use normal script/alignment/content correction and
explicit segment regeneration as appropriate. A saved reading can still fail
independent acoustic confidence or PCM checks; follow that actual cut blocker.

A caption blocker can offer **Confirm equivalent number** when the saved
measurements show that the two forms have the same complete numeric meaning
and surrounding wording. Listen to the excerpt, confirm, then use **Refresh
captions from existing alignment**. This confirmation is tied to the approved
script and original alignment. It leaves the recording and editorial approvals intact.

## Drafts, history, revocation and policy changes

**Draft** means local unsaved wording; **saved** means a source-bound decision
exists; **stale** means its source binding no longer matches; **revoked** retains
the previous decision in history. Default preview is not a saved confirmation.
Keyboard-labelled selects, input fields and buttons work at narrow widths.
Project changes, replaced sources and obsolete replies cannot restore old drafts
or audio previews over the current project. A newer local draft survives an
older save completing. After a stale-revision or uncertain transport result, use
**Reload pronunciation state**, inspect the current decisions and retry.

In **Saved decisions**, enter a **Revocation reason** and choose **Revoke
pronunciation**. Stale or orphaned decisions can also be revoked with a fresh
server binding. Revocation preserves immutable history and recomputes current
authority from what remains; it does not automatically regenerate anything.
New-synthesis changes require explicit audio regeneration. Existing-audio changes
invalidate downstream reference/caption/timeline/package authority while retaining
WAVs. Follow the returned prerequisite rather than assuming old outputs are
current. Revoking a choice may expose unresolved pronunciation again.

Choices and plans are revisioned in `artifacts/narration/numeric-speech.json`
(document schema 1), with immutable decision history and atomic source rechecks.
Independently verified generated audio records speech plans in narration schema 3;
retained legacy segments preserve their recorded provenance. See
[activation/storage recovery](narration-runtime.md#narration-activation-recovery).
Do not edit these documents or delete history to bypass a blocker.

Policy updates do not reinterpret saved plans, historical choices, old caption
corrections or frozen packages on read. Unsupported/unknown schema or policy
versions remain blocked for current use; preserve them for inspection and restore
a compatible application/document version. Supported stale decisions can be
reviewed/revoked against current sources. Explicit regeneration or cached refresh
creates successors under the current authority; approved historical package bytes
remain unchanged. General cut review and confidence calibration have separate
requirements; pronunciation never substitutes for them.

## Runtime setup and troubleshooting

Numeric parsing and choosing future wording require no model, credential or
network service. New production audio still uses the existing pinned Kokoro
runtime; timing uses the existing alignment runtime. Independent acoustic
verification uses the existing pinned CTC model when refinement is required.
Pronunciation review adds no provider, model download, environment variable or
hidden locale switch. Original-WAV preview uses local PCM slicing, without TTS,
ASR or an FFmpeg conversion. Generation/media verification and acoustic workers
retain their normal FFprobe/FFmpeg requirements.

Follow [clean-machine setup](narration-runtime.md#clean-machine-setup),
[independent acoustic setup](narration-runtime.md#independent-acoustic-scene-edges)
and [numeric dependency checks](narration-runtime.md#numeric-speech-first-use-checks).
Missing runtime/storage/media stays blocked with existing successful history
preserved. Reads, pronunciation save/revoke, preview and ordinary generation never
download missing assets automatically; installation commands are explicit.

## Shared authority and compatibility

`src/shared/numeric-speech.ts` owns the complete parser and bounded readings.
Meanings use digit strings with explicit sign/fraction/unit/date/sequence rather
than floating-point comparisons. Original UTF-16/token ranges and measured
word/phrase IDs with outer support remain indivisible. The browser consumes
server-produced options and IDs; it does not contain a second numeric grammar.

Recognition may split an expression such as `12.5%` into measured pieces
`12`, `.5` and `%`. Current captions and acoustic references join them only when
the original recognition phrase proves that exact text and ordered coverage.
All piece IDs, including the symbol, retain their complete outer support; raw
recognition and audio stay unchanged. Conflicting phrase text, missing symbols
or unsupported spaced notation remain blocked. A synthesis plan cannot supply
missing recognition evidence.

`composeNumericSpeechPlan` and `validateNumericReading` share that authority.
Only numeric ranges expand in a request; surrounding source text is unchanged.
Plans bind script, document/choice revisions, display/request hashes and exact
source mappings. Plan composition itself does not invoke models or grant cuts.

`matchPacingLexicalUnits` uses these semantics with explicit `numericPolicy`;
its omitted-policy branch and reconciliation algorithms 1–3 retain recorded
legacy semantics. Explicit current numeric caption refresh produces reconciliation
schema 3/algorithm 4. Independent worker measurements use schema 2/algorithm 3.
Current cut evidence uses schema 4/algorithm 5 and pacing uses schema/algorithm
5. These authority versions preserve the original raw measurements.

`resolveAcousticReferenceGroups` and timeline consumers share complete reference
groups for model requests and expected-evidence lookup. They retain recognition-
only removals and validated original support. Selected wording/provenance,
policy/plan/choice revisions and original ownership bind current readiness and
cache identity. A compatible pause-only change may reuse cached evidence after
restart; changed numeric authority cannot authorize a successor through an old
ready flag. Acoustic confidence, PCM, displacement and crop limits are unchanged.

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

The [durable probe report](../openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/evidence/numeric-candidate-evaluation.json)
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
