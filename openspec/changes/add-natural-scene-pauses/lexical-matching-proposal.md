# Bounded lexical equivalence — approved contract

The user authorized this general compatibility correction with “continue as you
see fit” after discussing the investigation and distinguishing application rules
from project-specific transcription differences. This supplements design
Decision 2. Implementation and verification evidence live in Phase 3 evidence;
approval alone is not reported-project acceptance success.

## Findings

Read all six saved alignment segments and compared their lexical streams to
approved narration. Seven differing spans exist: five numeric representations,
one compound spelling, and one genuine lexical substitution. Fresh alignment
already reproduced these exact segment timings/text. The current aligner accepts
overall lexical similarity >=0.85, while the new pacing matcher requires exact
token equality. Applying that 0.85 threshold to pacing would not establish a
unique scene-to-speech mapping and is not recommended.

| Approved text | Aligned text | Scene | Source span (seconds) |
|---|---|---|---|
| nineteenth | 19th | scene-6 | 3.56–4.68 |
| nineteen oh five | 1905 | scene-6 | 9.08–9.74 |
| photoelectric | photo electric | scene-6 | 11.66–12.14 |
| nineteen twenty seven | 1927 | scene-6 | 18.44–19.22 |
| nineteen twenty seven | 1927 | scene-7 | 29.78–30.66 |
| twenty twenty five | 2025 | scene-8 | 58.76–59.56 |
| what | with | scene-13 | 47.30–47.60 |

The last difference occurs in “These distinctions separate what the experiment
actually measures from …”. The recognizer's “with” confidence is 0.64308.
This suggests a recognition error but does not establish what the audio says.
[Native PCM listening excerpt](evidence/double-slit/lexical-investigation/what-with-context.wav)
covers source 43–54 seconds; the disputed word is at clip 4.30–4.60 seconds.
It has not been independently judged by listening in this investigation.

## Recommended contract

1. Keep exact NFKC/case/punctuation matching as the ordinary path. Add a small,
   deterministic English equivalence matcher at the existing semantic boundary;
   no percentage-similarity or general edit-distance acceptance.
2. Support digit ↔ English integer and ordinal representations in the bounded 0–9999 domain,
   preserving cardinal versus ordinal distinction, and English year readings
   for four-digit years (e.g. nineteen oh five / nineteen twenty seven /
   twenty twenty five). Compare complete numeric expressions against a unique
   equivalent expression; do not replace individual number words or simply
   sum them. Consume complete numeric runs; do not equate “twenty five” with
   separate digit tokens “20 5”. Nonidentical word-only numeric expressions
   remain unsupported. Different values, malformed ordinals, ambiguous parses, unsupported
   decimals/units/currencies and expressions outside the domain remain blocked.
   Existing exact identical text remains valid outside the equivalence domain.
3. Use an explicit reviewed compound-spelling alias table, initially
   `photoelectric` ↔ `photo electric`. Do not concatenate arbitrary adjacent
   words: e.g. “now here” and “nowhere” must not become equivalent. No global
   ASR substitution list, synonym matching or approximate spelling acceptance.
4. Match monotonically within each source section, retaining a correspondence
   from each approved token span to all original measured word/phrase IDs.
   Require a unique complete alignment path. Equivalent spans must not cross an
   approved scene/sentence boundary. Compare lexical tokens inside bundled
   measured entries when needed, but never split that entry's timing or select
   a boundary inside it. Use original
   first/last measured endpoints for the whole correspondence; never synthesize
   individual word times within a many-to-one number representation.
5. Keep approved script/storyboard agreement strict; equivalence applies only
   when associating approved narration with measured alignment. Use approved
   punctuation/scene positions for complete-thought selection, translated through
   the correspondence into measured units. Retain order, nonempty scene coverage,
   original identity/hash, timestamp and independent PCM safety checks.
6. Preserve original alignment, audio and source exports. Production captions
   continue to use observed timed words and their original IDs; accepting
   “1905” does not rewrite it to three newly invented timed words. Existing
   caption formatter/readability/visibility checks apply unchanged.
7. Continue blocking genuine substitutions such as “what” versus “with”, with
   actionable diagnostics containing section/scene, observed versus approved
   text and word IDs/times. Do not silently fix approved text, source alignment
   or captions. Listening review must decide whether the source alignment needs
   a correction or the spoken source needs regeneration. An explicit reviewed
   alignment-correction workflow would be a separate contract if chosen; it is
   not part of this numeric/compound matcher proposal.

## Interface and ownership sketch

- Preserve exported `matchSceneSpeechBoundaries(inputs)` and its existing
  `matched | blocked` result and `unsafe-scene-boundary` issue code.
- A cohesive internal pure lexical matcher owns comparison and correspondence;
  the semantic matcher consumes that correspondence for approved offsets and
  complete-thought endpoints. No file/network/model dependency or new config.
- No persisted schema/plan version, route or public factory change. Existing
  publisher retains all staging/registration/rollback ownership. Default runtime
  already registers the semantic matcher and needs no new dependency injection.
- Task 6.1 owns the correction and reported-project acceptance; ICL-1/PIL-39
  and ICL-4/PIL-42 remain In progress. Tasks 6.2/6.3 remain later owners for
  documentation and final whole-change closure. Numeric/compound acceptance
  alone will not unblock this project's “what”/“with” difference.

## Proof required before implementation completion

Public RED at `matchSceneSpeechBoundaries`: five numeric forms plus the compound
split, in context, assert exact original measured IDs/endpoints and correct
complete-thought boundary. Reject wrong numeric values, cardinal/ordinal
confusion, unreviewed compound joins, ambiguous correspondence, groups across
scene/sentence boundaries, lexical substitution and dropped/reordered words.
Retain existing word/media/PCM checks. Public caption/runtime checks must show
original word IDs exactly once, no invented timestamps/text and unchanged
source data. Real-project retry must report the next actual result honestly;
do not claim preview/media success while the substitution remains unresolved.

## Executed investigation proof

`python3 openspec/changes/add-natural-scene-pauses/evidence/phase-3-lexical-investigation.py`
→ exit 0, six segments, seven differences; hashes of four read source documents/
audio unchanged. Native PCM excerpt byte comparison passed. Full report:
[report.json](evidence/double-slit/lexical-investigation/report.json).
No new model invocation, source mutation or application-code change in this
investigation. No application behavior or final gate is claimed.

## Approved bounded substitution exception

The user approved [script-word reconciliation](script-word-reconciliation-proposal.md)
on 2026-10-24. Its separately validated provenance envelope allows only the
specified isolated one-to-one substitution family before the strict lexical
matcher runs. Rules 6–7 continue to apply to raw recognition and all unmatched
families; effective captions use approved wording only for recorded corrections.
