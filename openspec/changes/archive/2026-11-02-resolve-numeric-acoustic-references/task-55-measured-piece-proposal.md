# Task 5.5: measured numeric pieces — proposed contract correction

Status: **approach approved by the user (“ok do that”), 2026-10-31; implementation in task 5.5**.
Owner: task 5.5, ICL-2/PIL-49 and ICL-5/PIL-54. Task 5.6 remains separate.

## Actual application failure

Pinned Kokoro received the exact saved request:
`In nineteen eighty nine, the rate was twelve point five percent for twelve people.`
All six generated WAVs passed independent FFprobe and audio-bound plan validation.
The real tiny.en worker returns the intact phrase
`In 1989, the rate was 12.5% for 12 people.` but its measured words contain:

| ID suffix | Original text | Start | End |
| --- | --- | --- | --- |
| 1-6 | `12` | 2.10 | 2.44 |
| 1-7 | `.5` | 2.44 | 3.14 |
| 1-8 | `%` | 3.14 | 3.58 |

Current matching joins word strings with spaces, producing `12 .5 %`.
The complete-expression parser correctly rejects that spelling; correspondence
reports numeric-semantic-conflict. The symbol has no lexical token, so simply
removing inserted spaces would still risk losing its measured ownership.
No current caption/export success is claimed. This is not a missing model,
incorrect provider request or permission issue.

Affected current seams:

- `anchored-caption-correspondence.ts`: `rawText` uses joined original words;
  the fast path filters nonlexical words.
- `script-word-reconciliation-v3.ts`: current numeric support engine separately
  represents symbols and rejects symbols inside an indivisible group.
- `timeline-acoustic-reference-groups.ts` and `numeric-acoustic-references.ts`:
  current source groups retain original words but do not carry an exact original
  phrase-to-piece text mapping; the resolver joins original word strings again.
- Current hashes/replay/source readers must validate the same mapping rather
  than trusting approved display or saved synthesis intent as recognition.

## Proposed approach for approval

Keep the numeric grammar strict. Add one original-source mapping that can show
when a complete numeric expression in **original recognition phrase text**
consists of several measured pieces. Validate ordered exact text coverage and
original IDs/ranges/support before using it. Reconstruct only separators
introduced by the measured-word representation; do not repair a value, unit,
sign, decimal, date or sequence from approved wording or synthesis intent.

Use that same mapping in current caption correspondence and acoustic semantic
validation. Preserve every measured piece, including standalone symbols, inside
one indivisible complete-expression group. For this capture, the group owns
all three IDs, the original phrase ID and outer support **2.10–3.58 s**.
No internal timestamp or scene cut is created. Repeated expressions retain
distinct occurrence/source ownership. Nonnumeric replacement logic and legacy
reader semantics stay frozen.

Before production edits, fix the exact source-projection/type and hash/version
contract for this mapping in the contract inventory. In particular, the
acoustic input must carry enough original phrase evidence to recompute the
mapping; it cannot infer punctuation ownership from approved text alone.
Extend source validation/replay and ready/cache identities together. Preserve
old documents/history and reject unproven/tampered/stale mapping. No cut/model/
confidence/PCM/request limit, TTS choice schema or provider configuration change.

This proposal deliberately does not globally accept arbitrary whitespace in
numeric text (`1 2`, conflicting symbols or partial expressions), discard `%`,
trust phrase text when it disagrees with measured pieces, or turn a saved plan
into proof of recognized semantic agreement.

## Proof required within task 5.5

The captured public RED is in
`tests/32_resolve-numeric-acoustic-references/split-numeric-measurements.test.ts`:
one positive currently fails; changed fraction and missing percent remain
blocked. Extend the same behavior cycle for source-text disagreement, repeated
values, split units/signs, incomplete pieces, stale mappings and symbol support.
Public caption and request/expected-reference consumers must agree without
changing raw measurements or legacy outcomes.

After GREEN, refresh the retained real raw cache without TTS/ASR to prove
caption publication/display. Then finish the existing plan-change → restart →
explicit affected-segment regeneration acceptance (one further real TTS call,
no implicit recognition). Preserve original audio/raw/plan history and all
unaffected segments. Rerun affected suites/build and the broader shared-module
regression gate required by the skill. No task/ledger closure until those pass.

## Retained evidence and runtime hygiene

[Real blocked report](evidence/task-55-blocked-result.json),
[six-segment state](evidence/task-55-state.json),
[exact raw timing](evidence/task-55-raw.json),
[original generated hook WAV](evidence/task-55-initial.wav).
The portable regression capture is under the test directory and remains valid
if this change is archived. [Current execution proof](evidence/phase-3.md#task-55).

Historical disposable real project:
`/tmp/numeric-55-project-SSwmc0/fresh-numeric-real-narration`.
It was retained at the initial pause, then hash-verified, refreshed from cached
raw timing and cleaned after successful task 5.5 acceptance. All servers/workers
closed. Durable initial/successor reports, audio and portable tests remain proof.

## Verified outcome

The approved mapping is implemented and the twelve public measured-piece tests
pass. Real cached captions retain `1989`, `12.5%` and `12` without new recognition
or TTS. Changing year intent remains stale across restart until explicit segment
regeneration; original audio/plan/raw and five unaffected segments are preserved.
Total investigation: **seven real TTS / six real recognition** calls, no downloads.
Full suite: **2,959 passed / eight existing opt-in skipped**; build passes.
[Current completion/closure proof](evidence/phase-3.md#task-55-full-regression-and-scoped-closure).
Task 5.5 is complete; task 5.6 remains separate. No operator project changed.
