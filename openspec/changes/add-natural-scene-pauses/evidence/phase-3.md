# Phase 3 evidence

## Resume on the user-selected suffix branch

2026-10-24: user invoked apply and explicitly selected the already checked-out
`add-natural-scene-pauses-2` branch. Reuse the incomplete Phase 3 handoff,
Sections 5–6 approval, `tests/29_add-natural-scene-pauses/` and exact build
command `npm run build`. CLI schema `spec-driven`, state `ready`, 16/19 tasks
complete; Phase 3 3/6, next task 6.1. No implementation or task completion in
this orientation/checkpoint action.

Read current task/handoff, complete proposal/design/delta specs, lexical contract,
planning audit, local/project ledger and required contract/evidence inventories.
Cross-checked shared timing generation/readiness, alignment adapter/worker,
caption formatting and timeline input/paced-caption consumption. The raw timed
words currently feed both captions and pacing; the genuine-substitution rule
still blocks. Reconciliation is not present. Existing code and saved runtime
reports agree with the handoff's blocker and next direction. No identical
source/model recovery retry performed. The branch starts clean; the handoff's
historical statement that earlier work was uncommitted is not current git state.

Focused resume command:
`npm test -- tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-silence.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts tests/29_add-natural-scene-pauses/pacing-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=1`
-> exit 0, six files / 107 tests passed, no skips, 9.34s.
`openspec validate add-natural-scene-pauses --strict` and `git diff --check`
-> exit 0. These are resume checks, not the final gate or a new build result.

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/index `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`; 42 unique IDs, 35 Closed, three
Deferred, four In progress, zero Open. Local `integration-ledger.md`: four
In progress. Programmatic index/status/reciprocal PIL-39–42 checks passed.
No formal blocked-by dependency. Existing ownership remains task 6.1 correction
and media acceptance, 6.2 setup, 6.3 final audit; no ledger status transition.

Prepared [concrete reconciliation checkpoint](../script-word-reconciliation-proposal.md)
as proposed artifacts only. Classification: exploratory-design; no runtime
completion claimed. RED is inappropriate for an unapproved contract; strict
OpenSpec validation/diff review protect artifact integrity, and subsequent
public RED must establish the new observable behavior after approval. No new
dependency/configuration. Existing ICL-1–4 / PIL-39–42 own the exposed shared
raw/effective/caption/freshness obligations; no additional record or changed
owner needed. Canonical substitution rules and application code remain intact
pending the skill-required material-seam approval.

## Section 6 resume audit and acceptance blocker

2026-10-23: resumed the current incomplete Phase 3 handoff on branch
`add-natural-scene-pauses`, schema `spec-driven`. Reused unchanged approved
Sections 5–6 scope/interfaces and `npm run build` build decision. CLI and task
artifact agree: 16/19 overall, Phase 3 3/6, next task 6.1. No bounded batch.
Read complete task/proposal/design/planning audit, four delta specs, current
handoff/local ledger and project index/relevant PIL-39–42 records; reviewed
Phase 1/2 public inventories and Section 5 approval/task/handoff proof.
Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
No formal blocked-by dependency. Project: 35 Closed, three Deferred, four
In progress; local four In progress. Reciprocal links/statuses agree. Confirmed
default policy 1.0/0.4/algorithm 1, actual runtime selection and package inspector
registration, typed override and source/production clock contracts against code.

Resume verification:
- `npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts tests/29_add-natural-scene-pauses/pacing-consumer-clock.test.ts tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts --maxWorkers=1`
  outside sandbox: exit 0, seven files / 46 passed, no skips, 54.29s.
  Supplemental log `/tmp/natural-pauses-resume-tests.log`.
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-audio-proof.mts`:
  exit 0, seven audible ranges preserve retained source waveforms.
- `openspec validate add-natural-scene-pauses --strict` and `git diff --check`:
  exit 0. These are resume checks, not a final gate.

### Task 6-1 attempted — blocked

Classification: verification; completion level: runtime capability (not yet
achieved). No new behavior test: execute normal production generation on actual
saved inputs. Skipped-RED risk: production generation/readiness, sample/hash,
decoded silence/frame/caption checks would expose missing runtime behavior.
Integration obligation: progresses existing ICL-1/PIL-39 and ICL-4/PIL-42;
reported-project acceptance remains unproven. No status transition.

Resolved the original path from
`planning/issues/2026-10-20-caption-allocation-failure.md`:
`/mnt/e/Video_Projects/double-slit-experiment-explained`. Confirmed project ID
`de7d6bdf-8c7a-49e6-b3a2-3036c797f79e`, six source WAVs, 15 approved scenes,
saved alignment/timeline and `local-shell-4` render. Never wrote to that project.

Executed
`NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-double-slit-acceptance.mts`
outside sandbox: recipe exits 0 with an explicitly **blocked** production result;
this is not acceptance success. Full disposable copy inventory matched all 663
original files. Default production dependency factory, random unique IDs and
selected 1.0-second policy were used; injected model boundaries throw if TTS or
alignment is attempted. Generation returned `unsafe-scene-boundary`, scene-1 /
context / script-context: “Ambiguous or missing word timing.” No paced successor
or previews produced. Later targets 0.9 and 1.2 were deliberately not attempted
after this shared source prerequisite failed.

Read-only diagnosis: matcher initializes each phrase's word-order check at its
phrase start. In saved script-context alignment:
- `phrase-script-context-38` starts 84.56s, but its first word “The” starts
  84.42s (ends 84.84s): 0.14s before the phrase container.
- `phrase-script-context-42` starts 95.80000000000001s, but “rather” starts
  95.74s (ends 96.16s): 0.06s before its phrase container.

Those are the only word/container-order failures in the six saved segments.
No evidence yet establishes that repairing these containers alone would make
semantic/PCM/caption acceptance pass. Do not weaken checks or hand-edit saved
timing merely to produce previews. Current recovery points to source alignment.
Decision needed: regenerate alignment on the disposable copy through normal
operations, or investigate a separately approved matcher contract adjustment
that accepts independently valid word timing despite phrase-container drift.
The latter requires an artifact/interface decision and public RED before edits.

Retained [recipe](phase-3-double-slit-acceptance.mts) and
[complete source-hash/result report](double-slit/acceptance-report.json).
Recipe finally rehashed all 663 original files and proved exact equality, then
removed its owned `/tmp/natural-pauses-double-slit-*` copy. No server/PID or
other runtime artifact remains. Original policy stays 1.0. Task 6.1 remains
unchecked; 6.2/6.3 are unstarted under ordered task scope. Four ICL/PIL records
remain In progress. This is an issue pause, not a section/phase/final gate;
the existing handoff remains authoritative for unchanged Phase 3 contracts.

## Task 6-1 fresh alignment recovery

User authorized real alignment regeneration on a disposable copy and noted that
0.14s/0.06s discrepancies are small. Executed
`NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-double-slit-acceptance.mts --regenerate-alignment`
outside sandbox: exit 0, default local alignment adapter/model invoked through
the normal narration service; generation succeeded with 115 cues, source subtitle
export succeeded. Then default production timeline generation at 1.0 seconds
returned the same `unsafe-scene-boundary` word-timing issue. Recipe exit 0 records
the completed investigation, not successful pacing acceptance. No TTS generation.
Separate retained files preserve the original failed-attempt report.

Fresh `speech-timing.json` segments are exactly equal to the original saved
segments, including both word/phrase-container differences. This disproves
the hypothesis that old project files alone explain the rejection. The current
aligner reproducibly emits input accepted by existing alignment/formatting/export
but rejected by the new pacing matcher.

Read-only context: phrase 38's preceding phrase ends at 83.84s, before the word
at 84.42s; phrase 42's preceding phrase ends at 95.26s, before the word at 95.74s.
Neither reported difference implies overlap with preceding speech. The matcher
uses phrase.startSeconds as its initial wordEnd and requires strict containment;
that is the immediate rejection. These findings favor treating independently
valid measured word timing separately from phrase-container drift. They do not
yet prove all semantic/PCM/caption checks will pass after that adjustment.

Retained [fresh timing](double-slit/regenerated-alignment/speech-timing.json) and
[operation/hash report](double-slit/regenerated-alignment/acceptance-report.json)
contain actual regeneration/export results and failed timeline result. All 663
original files rehashed identically; disposable root cleaned in finally.
No application/default/timing-validation contract changed. Task 6.1 remains
unchecked; all four local/project obligations remain In progress. Next material
decision is a matcher contract adjustment, with artifact sketch and public RED
before implementation, rather than another identical alignment rerun.

## Task 6-1 approved word-timing correction

User accepted the recommendation to use valid word endpoints independently of
phrase-container drift with “ok”. The approved sketch retains public matcher
signature/result/issue/schema, phrase validity/order/provenance and lexical
coverage; tracks nonnegative, positive-duration, media-bounded speech order
across the entire segment, including mixed word/phrase-only joins. Does not
shift/clamp source timing or change PCM thresholds. Updated design Decision 2
and timeline delta scenarios to make this contract explicit. No new dependency,
configuration, persistence format or major interface. This correction is a
behavior cycle within the blocked 6.1 acceptance investigation; task 6.1 still
requires actual previews before completion.

Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts`
-> two failed (0.06/0.14-second container drift), 24 passed. New tests require
exact measured boundary endpoints despite phrase starts/ends that do not contain
them. Negative-time, cross-phrase-overlap and outside-media cases remain blocked.
Log `/tmp/natural-pauses-word-container-red.log`.

Correction: `src/timeline/scene-speech-boundaries.ts` retains one wordEnd across
the segment, rather than resetting it to phrase.startSeconds; checks words
against source duration rather than phrase.endSeconds and rejects negative starts.
All other matching/planning checks unchanged.

GREEN:
`npm test -- tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-silence.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts`
-> three files / 52 tests passed, no skips, exit 0.
`npm run build` -> exit 0. No failing test disabled or threshold weakened.

Expanded correction verification:
`npm test -- tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-silence.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts tests/29_add-natural-scene-pauses/pacing-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts`
outside sandbox -> five files / 72 passed, no skips, 7.39s, exit 0.
`openspec validate add-natural-scene-pauses --strict` and `git diff --check`
passed. This focused correction check is not the pending full-project final gate.

Actual default-runtime retry:
`NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-double-slit-acceptance.mts --word-timing`
outside sandbox -> exit 0 with **blocked** timeline result, not acceptance
success. The earlier word-timing rejection is cleared. New failure is
`unsafe-scene-boundary`, scene-1 / timeline / script-timeline:
“Alignment does not cover approved narration exactly.”
The following read-only lexical differences explain the next material decision:

| Segment | Approved script | Aligner text |
|---|---|---|
| timeline | nineteenth | 19th |
| timeline | nineteen oh five | 1905 |
| timeline | photoelectric | photo electric |
| timeline | nineteen twenty seven (twice) | 1927 |
| timeline | twenty twenty five | 2025 |
| competing-interpretations | what | with |

Existing approved contract explicitly excludes number/abbreviation expansion,
fuzzy matching and dropped words. These are separate from the approved timing
correction. No speculative normalization or speech substitution implemented.
Next decision: approve a bounded lexical-equivalence design for number/compound
forms and determine how to handle the genuine “what”/“with” discrepancy without
inventing timing or silently altering approved narration. Fresh alignment was
already identical; repeating it is not an evidence-based recovery here.

Retained [current result and complete original hashes](double-slit/word-timing/acceptance-report.json).
All 663 original files unchanged, owned disposable copy cleaned, no TTS/alignment
calls during pause-only retry. Task 6.1 remains unchecked; no 0.9/1.2 previews,
boundary table or final acceptance yet. ICL-1/PIL-39 and ICL-4/PIL-42 remain
In progress for this blocker, docs and final closure; other statuses unchanged.
This issue pause does not waive the final whole-project gate.

## Task 6-1 lexical matching investigation

User authorized investigation of a bounded matching rule (“sure do that”).
Classification: exploratory/design; not runtime-facing for this investigation.
No behavior implementation or new test in this step. Skipped-RED risk: an
application diff or changed source hashes would contradict this classification;
the diagnostic script explicitly compares read source hashes and exact native
PCM excerpt bytes. Behavior implementation requires its own public RED.

Executed `python3 openspec/changes/add-natural-scene-pauses/evidence/phase-3-lexical-investigation.py`
-> exit 0, six segments / seven differing spans (five number representations,
one compound split, one actual word substitution), read sources unchanged.
Initial inline diagnostic used a nonexistent narration `scriptSectionId` field;
corrected the diagnostic to derive the existing section kind from segment IDs,
without modifying production code or accepting approximate project linkage.
Saved recipe/report contain corrected operation and exact original identities.

Read the matcher and real paced-caption formatter, production timing validator
and local alignment adapter/worker. The adapter's existing 0.85 overall text
similarity does not prove unique scene mapping. Number normalization changes
token counts (1905 maps to three approved tokens) and therefore needs explicit
approved-token ↔ measured-word correspondence rather than replacing strings.
Caption formatter already retains measured text/word IDs; do not invent three
separately timed words for one measured numeric word. Generic adjacent-word
concatenation would falsely equate e.g. “now here” with “nowhere”; prefer an
explicit reviewed compound table. General substitutions cannot be classed as
equivalent spellings.

Prepared [bounded contract and interface proposal](../lexical-matching-proposal.md),
including all source spans/scenes, accepted/rejected grammar, correspondence,
boundary/caption invariants, unchanged public signature/schema/dependencies,
closure ownership and public RED plan. This remains **pending approval** and
does not supersede the active strict lexical contract yet.

The actual substitution is scene-13, script-competing-interpretations,
47.30–47.60s: approved “These distinctions separate what the experiment …”
versus aligned “… separate with the experiment …”; word confidence 0.64308.
That is consistent with recognition error, not proof of the spoken word.
Retained an 11-second native PCM excerpt from source 43–54s; disputed word is
at excerpt 4.30–4.60s. No listening verdict claimed.

Reports: [source comparison](double-slit/lexical-investigation/report.json),
[review excerpt](double-slit/lexical-investigation/what-with-context.wav).
Four read source files rehashed identically. Previous whole-project preservation
proof remains under the actual runtime retry. No original project mutation,
application behavior/config/dependency change, runtime process or cleanup debt.
Ledger delta: no new record/status; ICL-1/PIL-39 and ICL-4/PIL-42 retain actual
reported-project acceptance under 6.1 and final closure 6.3. Numeric/compound
implementation alone would not resolve the genuine substitution. Task 6.1
remains incomplete; 6.2/6.3 unstarted. Material matching-policy approval and
review of the actual substitution remain before claiming acceptance.

## Task 6-1 approved lexical compatibility correction

The user authorized proceeding with the proposed general application correction
with “continue as you see fit”. Reuse existing Phase 3 scope and build command;
no new phase/batch permission. Classification: behavior, boundary implementation
with actual reported-project runtime acceptance still owned by task 6.1. Accepted
contract: deterministic bounded digit/English numbers and explicit reviewed
compound spellings, complete monotonic correspondence to original measured
units, strict approved script/storyboard agreement, unchanged public matcher
signature/result/schema/configuration, genuine substitutions still blocked.
Canonical design/spec and lexical contract updated. ICL-1/PIL-39 and ICL-4/PIL-42
remain In progress; no new dependency or integration record.

Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts`
-> 16 failed / 15 passed (31 total), exit 1. Failure family: supported numeric/
compound variants, actionable mismatch diagnostics and caption provenance over
normalized numeric correspondence. Wrong values/substitutions remain blocked.
Supplemental log `/tmp/pacing-lexical-red.log`.

Initial GREEN:
`npm test -- tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts`
-> two files / 57 passed, exit 0. Initial build exposed two missing optional-word
narrowings in the new test; corrected non-null assertions for fixtures that
explicitly create word arrays. No runtime assertion or timing threshold changed.
This initial result does not establish the later bundled-entry correction.

First actual default-runtime retry with `--lexical-equivalence` rejects the
first ordinal despite isolated tests passing. Read-only diagnosis: current
alignment can have one indivisible measured entry containing multiple lexical
tokens, here `word-script-timeline-2-4`, text “19th century,” at 3.56s. Initial
numeric correspondence incorrectly required the normalization span to end at
an entry boundary. Comparing lexical tokens within that entry is safe provided
the resulting timing/ID remains whole and scene cuts never split it. This is
within the authorized correspondence contract, not a new timestamp invention
or general lexical relaxation. The exact initial failed result remains retained
under `double-slit/lexical-equivalence/acceptance-report.json`; later successful
or blocked retries must use a new retained directory.

Bundled-entry public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts`
-> one failed / 31 passed. Corrected correspondence to compare tokens inside an
entry while retaining one aggregate approved interval, source ID and original
start/end for that entire measured entry. Selection still cannot split a timed
entry. GREEN with boundary/caption suites -> 63 tests passed. Build caught a
read-only fixture-array assignment; replaced the fixture object immutably,
without weakening a production constraint. This was test typing, not a runtime
failure. An earlier full-suite attempt was deliberately stopped (only its owned
process tree) before changing this implementation; it is not passing gate proof.

Second runtime retry `--bundled-equivalence` advanced to “nineteen twenty-seven”
versus “1927”: the guard excluding signed digit normalization incorrectly
classified the hyphen inside spelled number words as a sign. Added two public
hyphenated-year cases, RED two failed / 33 passed. Corrected only that lexical
sign/word-hyphen distinction; negative-number conversion remains blocked.

Final focused command:
`npm test -- tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-captions.test.ts`
-> three files / 66 tests passed, no skips, exit 0 (1.04s).
`npm run build` -> exit 0. Scenario map: 16 numeric/compound variants and reverse
forms, bundled measured entry and hyphenated years retain exact IDs/endpoints;
wrong values, malformed/cardinal/ordinal variants, signed/decimal/currency/large
unsupported representations, arbitrary joins, substitutions and omitted words
remain blocked; approved scene/sentence crossing rejected; real numeric and
compound production captions preserve observed text and all original word IDs
once, without changing inputs. Existing boundary/PCM/caption tests remain green.

Third real retry:
`NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-double-slit-acceptance.mts --compatible-equivalence`
outside sandbox -> recipe exit 0, with explicitly **blocked** timeline result.
All six numeric/compound representation differences now pass the actual default
runtime; generation stops at scene-13 / competing_interpretations /
script-competing-interpretations, approved “what the experiment actually”,
observed “with the experiment actually”, measured
`word-script-competing-interpretations-19-4` at 47.3s. Recovery now identifies the
actual scene, approved/observed text, original ID and timestamp, not scene-1.
No similarity acceptance, hidden transcription repair or project-specific
exception added. Report: [latest runtime/source-hash proof](double-slit/compatible-equivalence/acceptance-report.json).
All 663 original files unchanged; disposable root cleaned. No TTS/alignment
calls on the pause-only retry. No preview or full media acceptance claimed.

Public/startup/configuration delta: existing exported matcher/status/issue family
and root export list unchanged; new helper is internal to timeline semantics.
Actual default runtime consumes it through the existing factory; no registration,
route, DTO, schema, provider/model, dependency, configuration or migration added.
Number grammar is deterministic 0–9999 digit/English integer/ordinal and four-digit
year forms; compounds use an explicit reviewed table. Observed words/captions,
native media/sample map, policy and PCM thresholds remain unchanged. ICL-1/PIL-39
and ICL-4/PIL-42 are progressed, not Closed: task 6.1 real-project transcription
recovery/previews, 6.2 docs and 6.3 final closure remain. No new or ownerless record.

Whole-project regression check after final bundled/hyphen corrections:
`npm test -- --maxWorkers=2` outside sandbox -> exit 0, 349 files passed,
five existing opt-in files skipped; 1713 tests passed / six existing opt-in
tests skipped (1719 total), 178.35s. No failures or timeout changes.
Supplemental log `/tmp/pacing-compatible-full-tests.log`.
Post-suite `npm run build` -> exit 0, log `/tmp/pacing-compatible-full-build.log`.
`openspec validate add-natural-scene-pauses --strict` and `git diff --check`
-> exit 0. New source/evidence links and current report's 663-file original
preservation/scene-13 issue assertions independently checked. No code changed
after these checks, only evidence/current-state summaries.

This is full regression proof for the compatibility correction, **not** the
whole-change final gate: reported-project previews/listening task 6.1 is still
blocked, and tasks 6.2/6.3 remain unchecked. Four ICL/PIL records remain In progress;
no Closed/Deferred transition. Scope still 16/19 overall, Phase 3 3/6. Optional
operator listening question was sent with the retained excerpt; absent an answer,
leave the genuine transcription discrepancy unresolved rather than infer a
correction. No permission question is needed to preserve this truthful state.

## Task 6-1 default source regeneration recovery

Operator listening response: “i think its with”. Treat as tentative evidence,
not a confirmed correction or permission to rewrite the approved script. Under
the existing instruction to continue as appropriate, attempted the existing
normal source-regeneration recovery on a disposable full copy. Original external
project remained read-only. No application code or acceptance rule changed.

Classification: verification; target completion level runtime capability,
not achieved for task 6.1. Public proof is actual source-segment generation,
alignment/export and timeline generation; no new behavior tests needed.
Skipped-RED risk: concrete operation results, source WAV hashes, model boundary
guards and original-file inventory prove the path rather than a mocked domain
claim. Existing ICL-1/PIL-39 and ICL-4/PIL-42 remain In progress; no new dependency
or integration record.

Executed:
`NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-double-slit-acceptance.mts --regenerate-source-segment`
outside sandbox -> recipe exit 0, source segment generated, default local model
alignment generated 115 cues, SRT/VTT export succeeded, default 1.0-second pacing
still **blocked** at scene-13 / competing_interpretations / word
`word-script-competing-interpretations-19-4` (47.3s), approved “what” versus
observed “with”. No 0.9/1.2 attempt or preview success claimed.

Only `script-competing-interpretations` was requested for source regeneration;
the local Kokoro worker actually ran. Regenerated source WAV SHA-256 is exactly
the original:
`sha256:eadabd83ce214eabe741587c1d510de2207b38b983a1c0634eb4b70bb6d5b059`.
All six active source WAV byte identities remain unchanged in the disposable
copy. This is not a successful repair: the default source pipeline deterministically
recreates the input that its downstream strict matcher rejects. It neither
establishes what word is audible nor supports another identical retry as recovery.

Retained [operation/hash report](double-slit/regenerated-source-segment/acceptance-report.json),
[regenerated source WAV](double-slit/regenerated-source-segment/script-competing-interpretations.wav)
and [fresh alignment](double-slit/regenerated-source-segment/speech-timing.json).
All 663 original files rehashed identically, and the owned disposable copy was
removed in finally. No dev-server/PID state changed; no worker remains after
the operation. Supplemental log `/tmp/pacing-source-recovery.log`.

No application code changed after the 1713-test full regression/build proof.
The new recipe branch uses existing generateSegment/generateSubtitleTiming/
exportSubtitles operations, with TTS prohibited again during pause-only tuning.
Current design decision remains explicit: accepting arbitrary different words
would change the approved strict-substitution rule. Remaining choices are a
reviewed source correction (different source realization or editorial change,
with its normal approval lifecycle) or a separately approved general boundary
matching policy that can flag a localized transcription difference without
silently altering source text/timing. Neither has been implemented here. Further
material design work must retain PCM and unique semantic boundary proof; no
whole-project text-similarity shortcut or project-specific exception.

Task 6.1 remains unchecked; 6.2/6.3 unstarted. Progress 16/19, Phase 3 3/6.
Four local/project records remain In progress. This is an issue pause, not a
phase/final gate. Existing default stays 1.0.

## Resume audit

2026-10-23: selected completed-phase resume from the authoritative Phase 2
handoff. Branch `add-natural-scene-pauses`, schema `spec-driven`, CLI/task
progress 13/19 complete, six pending in Sections 5–6. No implementation task
started and no Phase 3 interface approval recorded. Build remains `npm run build`.
Test directory remains `tests/29_add-natural-scene-pauses/`.

Read complete proposal, design, tasks, delta capability specs, planning audit,
current handoff and local ledger; read required Phase 1/2 public-surface
inventories and relevant task/gate evidence. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`; current local ledger
`integration-ledger.md`. Project counts: 35 Closed, three Deferred, three
In progress, one Open; local: three In progress, one Open. PIL-39–42 match
ICL-1–4 and reciprocal links. No formal blocked-by change; no archive closure
is used as proof of pacing. Statuses unchanged.

Cross-checks: default policy remains 1.0/0.4/algorithm 1; runtime factory
selects it and constructs real pacing/media/publication adapters. Source ranges
retain half-open sample bounds and derivedMedia identities, independently of
sceneVisibility. Publisher registers mapped exports/timeline while original
narration remains source-clock data. Producer request builder still gathers
original spoken-span audio references; producer inspect lacks explicit pacing
placements. Existing structural package helper schedules original audio and
derives scene edges from spoken spans. These are expected pending 5.1–5.2
obligations, not new verified package capabilities.

Executed outside sandbox:

- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-2-runtime-smoke.mts`
  exited 0, all five acceptance statements passed: selected-policy restart and
  regeneration; real registration failure with HTTP 409 and exact rollback;
  source-export invalidation; typed override without alignment; source audio
  regeneration prerequisites and approved/history-byte preservation. Disposable
  fixture cleaned by its finally block. Synthetic speech/structural package;
  does not prove paced composition placement or real rendering/listening.
- `npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/23_repair-render-package-input-preparation tests/27_scene-image-intake --maxWorkers=2`
  did not pass: image `package-image-lifecycle.test.ts` exceeded its original
  60,000ms timeout; `production-visual-producer.test.ts` reported two 5,000ms
  timeouts (inspection and recording), with ten other cases passing. Stopped
  this owned run and its workers after those failures (exit 143), rather than
  claiming an incomplete selection passed. Log:
  `/tmp/pacing-phase3-resume-tests.log`. Root cause not established; do not
  classify as infrastructure or increase timeouts without further evidence.

- Diagnostic isolation: `npm test -- tests/27_scene-image-intake/package-image-lifecycle.test.ts --maxWorkers=1`
  outside sandbox exited 0: one file / one test passed, test 17.41s, total
  20.03s, with original timeout/assertions unchanged. The first selection
  overlapped the separate runtime smoke. This establishes a passing isolated
  lifecycle, not the cause of the first timeouts or a complete focused pass.

- Repeated exact focused command above after the separate smoke completed,
  unchanged `--maxWorkers=2`, assertions and timeout limits, outside sandbox:
  exit 0, 81 files passed / three opt-in files skipped; 568 tests passed /
  four opt-in tests skipped, 124.79s. Both previously timed-out files passed.
  Log `/tmp/pacing-phase3-resume-serial-smoke.log`. Initial timeout cause is
  unproven; overlapping proof processes were removed from the successful run.
- Index audit found 42 unique project rows with counts above, verified
  reciprocal PIL-39–42/local statuses and handoff Markdown file targets.
  `git diff --check` passed. Repository status contains only this new evidence
  file; no dev-server changes or generated repository smoke artifacts remain.

Resume checks now pass. Previous Phase 2 handoff remains authoritative; no new
implementation or completed-phase claim replaces it. Implementation waits for
the required new-phase interface approval below.

## Approved Phase 3 interfaces

User approved this checkpoint with “it does” on 2026-10-23. The approval
covers the following phase scope and interfaces; it does not authorize a
multi-task bounded batch or waive the section-continuation checkpoint.

Scope: Phase 3, Sections 5–6, tasks 5.1–6.3. Begin with 5.1 only; no bounded
batch. Behavior tasks use public RED–GREEN–REFACTOR; verification/documentation
tasks use their smallest reliable checks. Build remains `npm run build`.

1. Prepared authoring inputs / producer inspection: expose an optional typed
   pacing snapshot derived from the current timeline, retaining plan schema 1,
   policy/hash, ordered sourceRanges with verified derivedMedia, explicit
   inserted/editorial intervals, sceneVisibility and mapped caption identities.
   Original WAVs remain provenance; derived chunks are executable inputs.
   Add deterministic content-bound chunk registrations to coordinated successor
   publication where needed by the existing expectedInputs/registration
   contract; include those writes in existing rollback/recovery ownership.
   Keep inspect results current|blocked|conflict and six upstream identities.
   Stale prepared requests require refresh through the existing workflow.
2. Package import/readiness: pass the current canonical pacing snapshot through
   the upstream-reader boundary. A dedicated placement inspector receives
   inspected frozen members and the plan, resolves package-local HTML/nested
   compositions using structured parsing, and checks actual audio start/duration
   and chunk hashes, scene identity/visibility and caption text/global intervals.
   Declared metadata alone cannot prove placements. Missing, duplicate,
   continuous-original, shifted or unverifiable canonical placements block with
   scoped package issues and regenerate-render-package recovery. Use explicit
   declarative timing/identity markers for paced scene/audio/caption elements;
   unsupported dynamic scheduling must fail actionably rather than be trusted.
   Preserve video-render-package.v1, byte identities, approval and frozen retry.
3. Inject file/reference inspection at the package boundary; keep the canonical
   plan-to-placement comparison cohesive and free of persistence side effects.
   Default adapter/backend startup owns registration of the actual inspector.
   Producer finalize uses the same contract where practical; application import
   independently validates it. Audit quality and scene-image consumers against
   sceneVisibility/captionMappings instead of raw cumulative segment offsets.
4. Media proof: use existing FFprobe/FFmpeg/HyperFrames/browser adapters on
   disposable fixtures, same-WAV and cross-section boundaries; retain measured
   silence, exact source sample/hash proof, before/during/after visual frames
   and mapped caption intervals. Task 6.1 uses only a disposable double-slit
   copy and produces 0.9/1.0/1.2 previews, retaining the 1.0 default. Owned
   temporary output cleanup belongs to each proof; retain reviewable evidence.

Obligations: ICL-4/PIL-42 progresses through 5.1 authoring, 5.2 actual import
validation and 5.3/6.1 render/listening proof; 6.3 owns final closure. ICL-1–3 /
PIL-39–41 retain media acceptance/setup/final owners 5.3/6.1–6.3; source,
publication and startup regressions must remain green. No closure transition
until actual acceptance evidence and required gates pass. No new model,
credential, environment variable or settings screen is proposed.

## Task 5-1

Classification: behavior; completion level: runtime capability. Public scenarios:
prepared inputs/real producer expose all derived chunks and canonical timing;
finalization preserves exact mapped exports/chunk identities; existing paced
successors can explicitly upgrade registrations; quality and image/visual
planning consume mapped clocks. Actual composition-placement validation remains
5.2; real speech/render/listening remains 5.3/6.1.

Public RED commands:
- `npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts`
  outside sandbox failed one: prepared request omitted paced audio inputs.
- `npm test -- tests/29_add-natural-scene-pauses/pacing-consumer-clock.test.ts`
  failed three / passed one: shifted/wrong-scene rich cues were accepted and
  visual planning used spoken boundaries 2.31/2.69 instead of visibility 2.6.
- Package finalization regressions failed two: source media substitution was
  accepted as a successor. First audio fixture later proved an entire unsplit
  source WAV was byte-identical to its valid derived chunk (idempotent success
  was correct); changed substitution to a different original section WAV rather
  than rejecting equal bytes or weakening the media identity requirement.
- Explicit-regeneration regression failed with HTTP 409: identical-successor
  reuse could not add missing chunk registrations. Upgrade now requires all
  existing timeline/export/media checks before journaled successor publication.

Focused GREEN:
`npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-consumer-clock.test.ts tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts`
outside sandbox -> five files / 37 tests passed, 29.84s. `npm run build`
passed after adding explicit narrowing for the optional producer snapshot in
the test. Stronger media/generated-visual/caption-plan assertions were added
after this run and are included in the subsequent integration selection.

Public changes: producer `CurrentRenderPackageVisualInputs.pacing?: ScenePacingPlan`
is an immutable schema-1 snapshot, preserving existing result discriminants and
six identities. Requests pin deterministic `production-pacing-audio-<raw-hash>` /
`paced-narration-audio` workspace registrations. Coordinated publisher owns
these registrations in the existing project.json journal, rollback and restart
contract; retains immutable historical chunks. Workspace registration hash is
UTF-8; media/member identity is independently raw-byte SHA-256. Source WAVs
remain provenance, unchanged. Finalizer requires range-ID narration tracks with
exact derived member hashes and byte-identical mapped subtitle tracks, including
before idempotent return. Does not yet prove actual HTML placement.

Consumer audit: production request builder/producer now supply chunks/plan;
shared package fixture schedules each range once, uses sceneVisibility and
mapped global cues with explicit source-range/scene/cue markers. Quality reader
checks pacing mapping identity/interval and visibility instead of accepting
midpoint-only drift; preserves legacy midpoint behavior. Renderer public plan
uses canonical visibility for segment/image/generated layers and mapped caption
intervals. Frozen execution already copies approved members and transforms URLs
without retiming; source formatting/stage measured totals intentionally remain
on the source clock. No other raw offset/one-file-per-segment production
package consumer found in src/render, src/quality or src/production-workflow;
legacy source-clock formatter offsets are not production scheduling. Producer
skill/contract/command guidance documents markers, chunks, gaps and source
versus production identity. Actual import enforcement is the exact next task.

Ledger delta: ICL-4/PIL-42 Open -> In progress; authoring path verified,
actual placement/import/render/listening remains 5.2–5.3/6.1, final closure 6.3.
Project counts now 35 Closed, three Deferred, four In progress, zero Open;
local four In progress. ICL-1–3 remain unchanged. No new tools, credentials or
configuration; existing Node/tsx, FFprobe, contained storage and producer setup
remain applicable, pacing setup docs owned by 6.2. Disposable workspaces cleaned
by fixture finally blocks; no original external project changes.

Task 5.1 final integration selection:
`npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/23_repair-render-package-input-preparation tests/27_scene-image-intake tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts --maxWorkers=2`
outside sandbox -> exit 0, 85 files / 595 tests passed, three opt-in files /
four opt-in tests skipped, 171.28s. Includes stronger image/generated visual
and mapped caption interval assertions. Log `/tmp/pacing-5-1-regression.log`.
`npm run build` passed; `git diff --check` passed. Task 5.1 checked after
proof/ledger updates; overall 14/19, Phase 3 1/6.

## Task 5-2

Classification: behavior; completion: runtime capability. Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts`
outside sandbox failed: normal selected-task import accepted HTML with an
unrecognized source-range marker. No producer declaration or member hash was
invalid: the test recomputed actual member/package hashes independently.

GREEN: `npm test -- tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts`
outside sandbox -> three files / 13 tests passed, 34.41s. `npm run build`
and `git diff --check` passed. Expanded existing-surface selection:
`npm test -- tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/23_repair-render-package-input-preparation tests/27_scene-image-intake tests/29_add-natural-scene-pauses --maxWorkers=2`
-> 95 files / 660 tests passed, one existing 48kHz stereo media test exceeded
its unchanged five-second limit; four opt-in files / five opt-in tests skipped.
No placement/lifecycle assertion failed. Diagnostic unchanged-limit recheck
`npm test -- tests/29_add-natural-scene-pauses/pacing-media.test.ts --maxWorkers=1`
outside sandbox -> 11 tests passed, 13.94s. This is focused task verification
with an isolated timeout recovery, not a claimed clean final full-suite gate.
Logs: `/tmp/pacing-5-2-focused.log`, `/tmp/pacing-5-2-regression.log`,
`/tmp/pacing-5-2-media-recheck.log`.

Scenario map: normal production import/readiness and producer finalizer check
actual reachable HTML plus copied-byte identities. Ten import mutations cover
missing range, shifted audio, wrong scene edge, forged/shifted cue, missing clip
class, wrapped audio, source trimming, runtime scheduling and absent track.
Same-WAV inspector matrix verifies source-chunk identity/duration despite equal
root duration, missing/duplicate ranges, wrong caption text, nonnumeric timing
and unreachable decoy markup. Positive standalone/nested scene/caption clocks
resolve document-relative member paths and offsets; narration remains a direct
host-root child. Caption text/global intervals and mapped subtitle hashes agree.
Every prior approved member stays byte-identical. Existing exhaustive-inventory
gating intentionally blocks retry while new undeclared candidate files remain;
after removing only the owned rejected candidate, exact approved retry resolves
ready. No weakening of this established contract. Handoff issue DTO retains its
existing shape (code/field/member/output); package service separately verifies
the exact regenerate-render-package recovery field.

Public changes: `RenderPackageUpstreamReadResult.current.pacing?` carries
`RenderPackagePacingInputs` (plan, cue IDs/text, SRT/VTT hashes); current mapped
exports are loaded contained and rechecked against the canonical export identity.
`RenderPackageInputReaderDependencies.pacingInspector?` is injected, required
for a current paced timeline; missing configuration blocks actionably.
`createPacingPackagePlacementInspector` / `RenderPackagePacingInspector` are
root exports. Default production factory/backend owns actual registration.
New package issue `pacing-placement-mismatch`, recovery regenerate-render-package.
Manifest schema remains video-render-package.v1. Stale timeline identities stay
stale before current-plan placement comparisons; approved execution remains
read-only. Inspector resolves only reachable standalone/template documents,
checks unique IDs/direct clip registration and audio/range/scene/cue placements,
rejects explicit dynamic timing and recognized authored runtime scheduling.
It is structured static contract validation, not a sandbox or general proof of
arbitrary JavaScript/CSS behavior; actual rendered visibility/audio remains 5.3.
Internal visual animation remains permitted.

No new tool/configuration: reuse pinned parse5, contained file reads and existing
production factories. Temporary roots clean through finally blocks. ICL-4/PIL-42
remains In progress: actual authoring/import enforcement verified; real rendered
speech/listening remains 5.3/6.1, final closure 6.3. Other statuses unchanged.
Task 5.2 checked after proof/ledger update: overall 15/19, Phase 3 2/6.

## Task 5-3

Classification: verification; completion: runtime capability. No new test suite:
execute a saved disposable operation recipe. Skipped-RED risk: normal timeline
generation, producer/finalizer/import/approval, renderer startup and independent
decoded audio/frame assertions fail if canonical timing is not actually reached.
Integration delta progresses ICL-1/PIL-39 and ICL-4/PIL-42; reported double-slit
listening acceptance remains 6.1, documentation 6.2, whole-change closure 6.3.

Exact final commands:
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-render-smoke.mts`
  outside sandbox -> exit 0. HyperFrames lint, runtime validate and inspect pass;
  real selected-task import, explicit package approval and default production
  render succeed. Six actual decoded silent boundary windows, eight rendered
  before/outgoing-gap/incoming-gap/after frames, exact native source coverage
  and unchanged frozen member checks pass. Original external/project narration
  files are read-only; disposable workspace is cleaned in finally.
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-audio-proof.mts`
  -> exit 0. Seven audible source ranges independently correlate with decoded
  video speech, minimum normalized correlation 0.999983085630527, all RMS >0.01;
  five source-only quiet pieces remain covered. Every source frame is also
  independently recovered byte-for-byte by concatenating native derived PCM.
- `npm run build`, `openspec validate add-natural-scene-pauses --strict` and
  `git diff --check` passed. No full-suite/final gate is claimed at this section.

Retained artifacts (relative to this change):
- [Preview](render-fixture/preview.mp4), 1280x720 / 30fps, plan 27.020s,
  measured container 27.051s (within one video-frame tolerance).
- [Complete numerical proof](render-fixture/proof.json): input/excerpt hashes,
  initial fixture alignment, exact sample/range inventory, all six quiet windows,
  eight identical global JSON/SRT/VTT cue intervals, 17 unchanged frozen member
  hashes, effective policy and full plan, actual FFprobe streams/duration.
- [Decoded speech proof](render-fixture/decoded-speech-proof.json),
  [codec control](render-fixture/codec-control.json),
  [approved HTML](render-fixture/approved-index.html),
  [approved manifest](render-fixture/approved-manifest.json), exact mapped
  `render-fixture/captions.json`, `.srt`, `.vtt`, three immutable source fixture
  WAVs, lint/validate/inspect JSON, render status/logs, and eight PNGs under
  `render-fixture/frames/`.

Boundary table (canonical seconds):

| Transition | Source files | Native usable quiet | Outgoing speech end | Visual switch | Incoming speech | Added quiet |
|---|---|---|---|---|---|---|
| Scene 1 → 2 | Same hook WAV | 0.20 | 5.53 | 6.13 | 6.53 | 0.80 |
| Scene 2 → 3 | Hook → context WAV | 0.31 | 10.79 | 11.39 | 11.79 | 0.69 |

All six boundary interiors measured below decoded peak 0.005 independently of
plan metadata (first two peaks 0.000926 / 0.000897 over 0.94s windows, excluding
30ms per codec edge). Default outgoing/incoming visual ownership is 0.6/0.4s.
Decoded color pixels prove before/during/after scene ownership; gap caption
pixels match the scene field. Visually inspected outgoing/incoming silence and
after-speech frames: correct outgoing/incoming text and incoming captions, no
caption across the artificial pause. Source files total 22.4s; new silence 4.62s;
12 native ranges preserve all six source WAVs once, including source-only tails.

Fixture scope and limits: real speech excerpts come from the existing local
Path of Exile narration, not the reported double-slit project. The recipe creates
new fixture source WAVs by copying exact selected sample ranges and provides
explicit conservative initial fixture word/phrase bounds, manually checked
against PCM (e.g. 5.53–5.73 is quiet). It does not edit original WAVs or source
alignment and does not claim production alignment-model execution. Cached input
adapters run six times during initial fixture construction; counts do not
increase during package authoring/rendering. Real reported-project alignment and
0.9/1.0/1.2 listening comparisons still belong to 6.1.

Decoded-audio investigation: the initial ±10ms waveform comparison failed at
0.689 correlation. A broader diagnostic found a consistent 512/24000 = 21.333ms
shift, with >0.99998 correlation after alignment. Independent FFmpeg control
(`source-0.wav` -> 48kHz stereo AAC 192k ADTS -> M4A stream-copy -> 24kHz mono
f32) reproduces the exact 512-frame priming; ordinary direct M4A encoding gives
zero lag. Retain strict waveform and audible-energy checks, and independently
assert synchronization drift <=1/30s. No application code, word timing, decoder
output or accuracy threshold was weakened. This is AAC mux priming within the
explicit final-frame tolerance, not missing/reordered source speech.

Underlying render logs retain the existing execution-copy multiple-root lint
warning; the original candidate's lint/validate/inspect pass. Compiled audio
count is exactly the 12 planned chunks, decoded speech and gap evidence pass,
and no duplicate/omitted audio is inferred from the warning. No renderer or
approved package bytes were modified to obtain success.

Task 5.3 completed only after the final retained render and decoded speech checks.
Overall 16/19; Phase 3 3/6. Section 5 complete. ICL-1 and ICL-4 remain In progress
for reported-project acceptance/setup/final closure; all four local records
remain In progress. No Closed/Deferred transition or whole-change completion.

## Section 5 continuation checkpoint

Current session loaded new package contracts, registration/upgrade and static
placement implementation, regression timeout investigations, real-speech fixture
construction and codec/media evidence. No platform context meter is available;
no percentage is inferred. Recommend a fresh-session handoff to reduce context
quality risk before the final acceptance/closure sweep.

Next section has three tasks: 6.1 verification on a disposable copy of the
reported double-slit inputs with three listening targets; 6.2 mechanical setup,
policy/restart and recovery documentation; 6.3 full focused/project tests, build,
strict validation and entire-change dependency/configuration/public-surface
closure audits. Exact external double-slit source location still needs to be
resolved from local context or the operator. Do not substitute this PoE fixture
for that acceptance requirement. No new major seam is planned.

Handoff is recoverable: approved interfaces, all current source/public contracts,
exact commands, passing scenario evidence, initial timeout/codec investigations,
retained media and explicit remaining owners are durable here and in code/ledgers.
Build stays `npm run build`; test directory remains tests/29_add-natural-scene-pauses.
Next task is exactly 6.1. The user chose “write the handoff” on 2026-10-23.
Section 6 remains unstarted; the mid-phase handoff is written after that choice.

## Section 5 handoff verification

User choice: write a mid-phase handoff and stop for a fresh session. Phase 3
interface approval remains valid and unchanged; no new scope/batch approval.
Last task 5.3; next task 6.1. Progress 16/19 overall and 3/6 Phase 3. Build
command remains `npm run build`, passed at the Section 5 completion check.
No production code changed since that check; only evidence, task/ledger state
and the handoff were updated.

Executed focused handoff command outside sandbox:
`npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts tests/29_add-natural-scene-pauses/pacing-consumer-clock.test.ts tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts --maxWorkers=1`
-> exit 0, seven files / 46 tests passed, 54.14s; no skips or failures. Log
`/tmp/pacing-section5-handoff-check.log`. Existing broader-run timeouts and
isolated unchanged-limit recovery remain documented under Tasks 5.1–5.2;
this focused pass is not a final full-project gate.

`NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-audio-proof.mts`
passed again: seven audible ranges correlate with retained source fixtures,
minimum >0.99998 and drift within one 30fps frame. No source or render writes
in this read-only check except refreshing decoded measurement JSON.
`openspec validate add-natural-scene-pauses --strict` and `git diff --check`
passed. Retained preview, eight frame PNGs, mapped exports, source fixtures,
approved HTML/manifest and all proof targets exist.

Ledger reconciliation: 42 unique indexed project records: 35 Closed, three
Deferred, four In progress, zero Open. Four local records In progress.
PIL-39–42 and ICL-1–4 reciprocal links/statuses match; active/archive locations
are unchanged. Reported-project acceptance 6.1, setup 6.2 and final closure
6.3 remain owned as described in the current records. No status/closure
transition for this documentary handoff.

The complete previous handoff is preserved, with verified reversible relative
link rebasing, at [historical Phase 2 handoff](phase-2.md#superseded-handoff-phase-2-completed-phase).
The new handoff preserves default/source/map/editorial/public/startup contracts,
Phase 3 interface approval, exact build/test commands, current proof limits,
remaining owners and the unresolved double-slit input location. A temporary
sibling is verified before replacing the sole active handoff. Section 6 was
not classified, tested or implemented as part of writing this checkpoint.

## Superseded handoff Phase 3 Section 5 with interim issue notes

Historical, superseded by the 2026-10-24 task-6.1 issue handoff. Full previous
content retained; relative links rebased from change root to evidence directory.
Earlier unresolved-path/unstarted-section text is historical, not current state.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
# ↳ Phase 3 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` / `add-natural-scene-pauses`
**Trigger:** Section 5 completed. Recommended a fresh session after package contracts, runtime/media proof and timeout/codec investigations; user chose “write the handoff”.
**Boundary assessment:** The session loaded substantial implementation and evidence; no platform context meter was available. Section 6 has three substantial acceptance/documentation/final-audit tasks. Public contracts, approvals, exact proof and remaining owners are durable, so a handoff has low information-loss risk. [Detailed assessment and choice](../evidence/phase-3.md#section-5-continuation-checkpoint).
**Progress:** 16/19 overall · Phase 3: 3/6 · Phases 1–2 complete.
**Completed section:** 5 — Frozen package authoring and execution.
**Next section:** 6 — Practical acceptance, documentation and closure.
**Last completed task:** 5.3 — Real rendered same-WAV and cross-section fixture proof.
**Next task:** 6.1 — Disposable reported double-slit acceptance at 0.9/1.0/1.2 seconds, including scene 3 → 4.
**Latest issue pause:** Task 6.1 remains incomplete. Approved word-container and bounded lexical compatibility corrections are implemented. Public RED/GREEN, 66 focused tests and build pass; actual double-slit-copy generation now passes all numeric/compound differences and blocks precisely on scene-13 what/with at 47.3s. Read [current correction and runtime proof](../evidence/phase-3.md#task-6-1-approved-lexical-compatibility-correction) and [approved lexical contract](../lexical-matching-proposal.md). All 663 original files unchanged, copy cleaned, default remains 1.0. Project-specific transcription recovery/previews remain. The operator tentatively heard “with”; default source-segment regeneration was then attempted on a disposable copy and produced an identical WAV, fresh alignment and the same blocker. Read [source recovery proof and remaining design choice](../evidence/phase-3.md#task-6-1-default-source-regeneration-recovery). Repeating the same recovery is not supported by this evidence. This supersedes unresolved-path, earlier lexical-approval and old timing-blocker statements below; earlier evidence is historical. Final correction regression: 349 files / 1713 tests passed, six existing opt-in tests skipped; post-suite npm run build, strict OpenSpec validation and diff check passed. This is not whole-change closure; exact proof and remaining owners are in the current evidence section.
**Test directory:** `tests/29_add-natural-scene-pauses/`.
**Build check:** `npm run build` — unchanged from approved Phase 1/2/3 interfaces and passed after Section 5 implementation. [Current proof and continuity](../evidence/phase-3.md#task-5-3).

**Approval and scope:** Phase 3 Sections 5–6 and all proposed major interfaces were approved by the user with “it does”. [Approved interfaces](../evidence/phase-3.md#approved-phase-3-interfaces). Reuse this approval on verified incomplete-phase resume; do not ask for the same interface approval again unless a material contract changes. Work one task at a time; no bounded batch was approved. Section 6 has not started. This handoff is the user's chosen continuation path, not a phase/final gate.

**Focused verification — rerun on resume:**
- `npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts tests/29_add-natural-scene-pauses/pacing-consumer-clock.test.ts tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts --maxWorkers=1` outside sandbox → seven files / 46 tests passed, 54.14s. [Exact handoff results](../evidence/phase-3.md#section-5-handoff-verification).
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-audio-proof.mts` — read-only verification of retained decoded speech/source fixtures. [Render/audio proof](../evidence/phase-3.md#task-5-3).
- `openspec validate add-natural-scene-pauses --strict` and `git diff --check` — artifact/format checks, not substitutes for the final full suite.
- Producer subprocesses and actual runtime/render smokes require outside-sandbox execution. Do not overlap heavyweight smokes and test selections. Existing two-worker runs had isolated unchanged-limit timeouts; their isolated rechecks passed. Preserve this history and do not silently raise test timeouts. Final full-suite gate is still task 6.3.

**RED/GREEN evidence since previous handoff:**
- 5.1 behavior/runtime capability: prepared requests initially omitted chunks; quality accepted shifted mapped cues and visual planning used spoken edges. Source substitutions and old-successor registration upgrades also exposed public failures. All corrected, with a clean 85-file/595-test integration selection. [Scenario map](../evidence/phase-3.md#task-5-1).
- 5.2 behavior/runtime capability: public import initially accepted mistimed HTML despite valid member/package hashes. Actual import/readiness and producer preflight now reject wrong/missing/duplicated chunks, scene/caption mismatch and unsupported canonical timing. Standalone/nested positive cases, approved history and gated retry pass. [Scenario map and timeout recovery](../evidence/phase-3.md#task-5-2).
- 5.3 verification/runtime capability: actual default production renderer, real cached speech fixtures, all native source samples once, six decoded silent boundaries, eight boundary frames, eight identical mapped JSON/SRT/VTT intervals, seven audible waveform comparisons and 17 unchanged approved members. [Complete proof, limitations and codec investigation](../evidence/phase-3.md#task-5-3).

**Changed public surfaces and carried decisions:**
- ONE [typed policy](../../../../src/timeline/scene-pacing-policy.ts): total scene silence 1.0s, requested incoming visual lead-in 0.4s, algorithm 1. Default startup and runtime factory use it; typed generation override does not change normal selected-policy readiness. No env var or settings screen. Retain 1.0 absent user-directed tuning.
- [Canonical schema-1 plan](../../../../src/timeline/scene-pacing-plan.ts): ordered half-open source sample ranges exactly once; independent `sceneVisibility`; explicit policy `insertedSilences`; optional full-duration `editorialIntervals`. Use [mapPacingSourceTime](../../../../src/timeline/scene-pacing-planner.ts) with start/end edge semantics and 1e-7-second precision. Never reconstruct raw cumulative offsets. Original WAVs, alignment, narration state and source exports remain on the source clock.
- Preserve the user-approved editorial contract: 0.62 natural + 0.5 requested editorial = 1.12 total, no top-up. Retain full editorial IDs/kinds/durations/order, including trailing beats. Automatic pauses remain internal scene-only pauses. [Approval/contract](../evidence/phase-2.md#task-4-1-approved-editorial-interval-contract).
- `sourceRanges[].derivedMedia` identifies executable immutable PCM chunks. Spoken-span `audioArtifactRef` / range `sourceAudioArtifactRef` still identify original media. Production captions bind both `timeline.inputs.captions` and `pacing.productionCaptions`; source export identities remain under `pacing.sourceInputs`. Never remap mapped cues or overwrite source inputs.
- [Publisher](../../../../src/timeline/pacing-successor-publication.ts) adds deterministic [chunk registrations](../../../../src/timeline/pacing-artifacts.ts): `production-pacing-audio-<raw-hash>`, type `paced-narration-audio`. Existing schema-1 journal backs up project.json and owns registration rollback/restart. Registration hashes use workspace UTF-8 hashing; derived/member hashes use raw bytes. Explicit generation can upgrade older paced successors missing chunk registrations only after existing timeline/export/media checks pass. Retain immutable history and never steal `.render-package-visuals.lock`.
- [Request builder](../../../../src/production-workflow/production-package-request-builder.ts) pins all derived inputs. [Producer inspection](../../../../src/production-workflow/render-package-visual-producer.ts) exposes optional `pacing?: ScenePacingPlan`, keeping existing current/blocked/conflict and saved/unchanged discriminants and six upstream identities. Stale requests require application refresh; producer cannot edit upstream JSON.
- [Package contracts](../../../../src/render-package/index.ts): optional current-upstream `pacing?: RenderPackagePacingInputs` contains plan, cue IDs/text and subtitle byte hashes. [Current reader](../../../../src/render-package/pacing-package-inputs.ts) rechecks mapped export identity. `RenderPackageInputReaderDependencies.pacingInspector?` is required for current paced input; missing injection blocks actionably. [Production factory](../../../../src/render-package/production-render-package-adapters.ts) registers the actual inspector for default startup. Root exports include `createPacingPackagePlacementInspector`, `RenderPackagePacingInputs`, `RenderPackagePacingInspector`.
- [Placement inspector](../../../../src/render-package/pacing-package-placement.ts) returns issue arrays; new issue `pacing-placement-mismatch`, recovery `regenerate-render-package`. It reads actual reachable HTML/template trees and inspected members, resolves nested scene/caption clocks and package-relative paths, and requires explicit canonical IDs/times/track registration. Direct host-root narration uses `data-source-range-id` and `trackId: rangeId`, exact chunk hash, zero gain/no trim. Scenes use `data-scene-id` and `sceneVisibility`; captions use `data-cue-id`, mapped global intervals and exact text. Missing/duplicate/unverifiable declarations and recognized authored dynamic scheduling block. This is static contract validation, not a general JavaScript/CSS sandbox; real rendering is independent proof. Manifest stays `video-render-package.v1`.
- [Package input reader](../../../../src/render-package/render-package-input-reader.ts) preserves stale-upstream handling before current-plan placement checks. Existing exhaustive inventory intentionally blocks approved retry while undeclared successor files remain; removing only owned rejected candidate files restores the same approved bytes. Do not weaken inventory or rewrite approved members. Handoff issues retain their existing DTO shape; exact recovery is asserted separately at package-service boundary.
- [Quality reader](../../../../src/quality/production-quality-runtime.ts) consumes exact pacing caption mappings/visibility and retains legacy midpoint behavior. [Renderer planning](../../../../src/render/storyboard-renderer-service.ts) uses independent visibility for scene/image/generated layers and mapped caption intervals. Source formatting/stage measured totals intentionally remain source-clock data.
- [Producer guidance](../../../../.codex/skills/video-render-package/SKILL.md), contract/command references and [finalizer](../../../../.codex/skills/video-render-package/scripts/finalize-manifest.ts) consume the same chunks/clocks. Finalizer checks mapped bytes and actual placements before idempotent return; import independently checks them. `.codex` writes require sandbox escalation in this environment; the approved task authorizes these scoped edits.
- Phase 2 startup/route/command/stage/UI contracts remain binding: cached current timing, no TTS/alignment invocation for pause-only generation; durable scene/caption blockers at `artifacts/production-timeline/pacing-blocker.json`; `prepare-package` navigation; immutable approval/history; recoverable pending/committed/rolled-back journals. Exact inventories are Required context below.

**Required context:**
- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md), [planning audit](../planning-audit.md), [local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md) and relevant PIL-39–42 blocks. Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`. Archive: `planning/integration-ledger-closed.md`; resolve relevant records by index, not wholesale.
- Complete capability delta specs: [timeline](../specs/production-timeline/spec.md), [narration](../specs/narration-subtitle-pipeline/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- Complete mandatory inventories: [Phase 1](../evidence/phase-1.md#phase-1-public-surface-and-integration-audit), [Phase 2](../evidence/phase-2.md#phase-2-public-surface-and-integration-audit). Preserve all earlier public operation/issue/status literals, default/runtime/media/caption/journal/registration/source-clock invariants. New phase summaries above and [5.1](../evidence/phase-3.md#task-5-1)/[5.2](../evidence/phase-3.md#task-5-2) supplement those inventories.
- [Approved Phase 3 interfaces](../evidence/phase-3.md#approved-phase-3-interfaces), current Section 5 task evidence and [continuation assessment](../evidence/phase-3.md#section-5-continuation-checkpoint). These own existing approval, proof limits, remaining work and build continuity.
- [Saved render recipe](../evidence/phase-3-render-smoke.mts), [independent audio check](../evidence/phase-3-audio-proof.mts), [numerical/sample/caption proof](../evidence/render-fixture/proof.json), [decoded speech](../evidence/render-fixture/decoded-speech-proof.json), [codec control](../evidence/render-fixture/codec-control.json), [approved composition](../evidence/render-fixture/approved-index.html), [approved manifest](../evidence/render-fixture/approved-manifest.json) and [preview](../evidence/render-fixture/preview.mp4). Exact mapped exports, three fixture WAVs, eight frames and tool JSON/logs are retained beside these files.
- All newly changed public source files linked above; tests `tests/29_add-natural-scene-pauses/pacing-{package-inputs,package-placement,placement-inspector,consumer-clock}.test.ts`, publication/service/startup/UI tests, and updated shared helper `tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts`. No correct upstream behavior should be removed to manufacture RED.

**Supporting evidence:** [5.1](../evidence/phase-3.md#task-5-1), [5.2](../evidence/phase-3.md#task-5-2), [5.3](../evidence/phase-3.md#task-5-3), [current focused handoff verification](../evidence/phase-3.md#section-5-handoff-verification); earlier [default-factory correction](../evidence/phase-2.md#task-4-1-runtime-factory-correction), [runtime/source/restart/history proof](../evidence/phase-2.md#task-4-3), [mounted policy/recovery proof](../evidence/phase-2.md#task-4-2) and [Phase 2 gate](../evidence/phase-2.md#phase-gate). The prior completed-phase handoff is preserved as historical evidence, not another active resume instruction.

**Integration ledger state:** Project 42 records: 35 Closed, 3 Deferred, 4 In progress, zero Open. Local: four In progress. Reciprocal PIL-39–42 / ICL-1–4 links and statuses agree. No Closed/Deferred transitions in Section 5. Unrelated Deferred PIL-6/36/37 retain named agent-handoff/video/source-upload triggers and remain outside pacing scope.
**Unresolved obligations:**
- ICL-1/PIL-39: reported-project listening/sample/hash acceptance 6.1; pacing tool/configuration/storage setup 6.2; final closure 6.3. Real fixture render/media proof now exists; do not infer reported-project acceptance from it.
- ICL-2/PIL-40: final whole-change coordinated successor/source/registration/concurrency/restart audit and closure 6.3; related storage setup remains 6.2 under ICL-1/3.
- ICL-3/PIL-41: policy/restart/prerequisite/recovery docs 6.2; final startup/command/UI/configuration audit and closure 6.3.
- ICL-4/PIL-42: actual reported double-slit previews/listening at 0.9/1.0/1.2 and scene 3 → 4 (6.1), setup/production sequence docs 6.2, final lifecycle/render closure 6.3.
- Exact reported double-slit project/input location was not resolved. The repo's Path of Exile source WAVs were used read-only for the Section 5 fixture. That fixture has manually checked conservative initial timing; it is not proof of original double-slit alignment or listening preference. Resolve the real input path through available context or the operator before dependent work; copy to a disposable workspace and never modify the original external project.
- Rendered fixture AAC speech has independently confirmed 21.333ms ADTS priming, within one 30fps frame; minimum waveform correlation >0.99998. Plan/export clocks remain canonical. The underlying execution copy emits an existing multiple-root lint warning; original candidate lint/validate/inspect and actual decoded/frame checks pass. Retain both observations for final audit, without treating them as a whole-change gate.

All Section 5 changes remain uncommitted. Original external projects, source narration/alignment and approved user package bytes were not changed. Disposable runtime roots were cleaned; intended review artifacts remain under `evidence/render-fixture/`. No dev-server/PID changes remain. Do not suggest archive/completion until Section 6 and the prescribed final gate pass.

**Resume:** Clear context → `$openspec-apply-change add-natural-scene-pauses` (or `/opsx:apply add-natural-scene-pauses`). Read and verify this incomplete Phase 3 handoff, rerun its focused checks, retain unchanged interface approval and resume task 6.1.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->



## Section 6 user-selected mid-phase handoff

2026-10-24: user explicitly requested “Ok, then do the handoff notes” after
choosing a fresh session rather than finishing 6.1 in the current session.
This is a user-requested issue/mid-task handoff within incomplete Section 6,
not another Section 5 completion or a claim that Section 6 is untouched.
No new task/batch or application implementation in this handoff action.

Boundary assessment:
- Session load: lengthy cross-module implementation, source/runtime/media
  investigations and repeated design clarification. The user reported almost
  500k context usage and about 30% of the five-hour session limit remaining;
  no independent platform context meter is available, so these are user reports.
- Remaining work: 6.1 now requires a bounded script/transcription reconciliation
  decision, public behavior cycle, source/production caption and freshness proof,
  then three real-project preview policies. 6.2 docs and 6.3 whole-change audits/
  integration closure are substantial separate tasks. Do not rush that new seam.
- Recoverability: current code, exact public RED/GREEN and full-suite evidence,
  source hash reports, raw alignment/captions and failed recovery are durable.
  Preserve the proposed direction below explicitly to avoid repeating the
  investigation or making a project-specific exception.

### Script-word reconciliation direction — proposed, not implemented

Conversation clarified the actual path: approved script → Kokoro narration →
faster-whisper timed transcription → caption formatter/exports. Whisper does
not currently take caption wording from the script. Read-only inspection found
approved “These distinctions separate what the experiment actually measures …”
but raw phrase 19 and JSON/SRT/VTT captions all contain “with”. The new pacing
matcher compares approved text to that timed transcription (not directly to
SRT/VTT) and blocks at scene-13, word-script-competing-interpretations-19-4,
47.30–47.60s. This failure also occurs through normal Generate timeline.

User preference discussed: the approved script should supply intended caption
wording; measured alignment supplies timing. Proposed bounded fix:
1. Reconcile approved script tokens with timed words using a unique surrounding
   lexical context, reusing deterministic numeric/compound equivalence.
2. For a clearly matched one-word substitution, use the approved word with the
   existing measured timestamp. No hard-coded what/with replacement, generic
   fuzzy threshold, invented timestamps or rewriting audio.
3. Preserve raw transcription immutably and record correction/provenance. Both
   source/production caption generation and pacing must consume one consistent
   reconciled interpretation; changing SRT alone or relaxing only the scene
   matcher would leave contradictions and cyclic/stale identities.
4. Missing/extra words, ambiguous/repeated contexts, uncertain timing and unsafe
   boundaries still block with actionable recovery. Existing PCM, exact-once
   sample/word coverage, caption readability/global clock and history rules stay.
5. Public RED must show substitution correction, unchanged timing/source audio,
   original-word provenance, matching caption/pacing output and rejection of
   ambiguous/missing/extra-word cases, including reload/regeneration/freshness.

Keep this first correction one-to-one. Existing accepted numeric/compound
representation/provenance behavior is not permission to expand one timed “1905”
entry into three invented timed words. A different numeric caption-display
policy would need an explicit decision. Existing tests currently reject genuine
substitutions by design; change only the newly authorized safe-substitution
family after public RED and artifact updates, retaining ambiguity rejection.

This is a preferred design direction explained to the user, **not implemented**
and not a completed approval of a persisted schema or reconciliation interface.
The current canonical design/spec/lexical contract still deliberately blocks
genuine substitutions. On resume, first formalize the narrow contract in the
artifacts and identify raw-versus-reconciled storage/identity/readiness ownership;
use the skill checkpoint for any materially unresolved seam. Reuse existing
Phase 3 approval for unchanged scope; do not ask again about settled policy or
repeat the investigation. Do not implement a whole architecture rewrite.

Operator said “i think its with”: tentative listening evidence only. We have not
conclusively established whether pronunciation or recognition is wrong. Correct
captions are not proof of correct spoken audio. Reconciliation must not silently
claim to repair audio. Default regeneration produced byte-identical audio and
identical recognized discrepancy; do not repeat it as an expected repair.

### Current focused handoff verification

`npm test -- tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-silence.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts tests/29_add-natural-scene-pauses/pacing-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=1`
outside sandbox → exit 0, six files / 107 tests passed, no skips, 9.05s.
Supplemental log `/tmp/pacing-section6-handoff-tests.log`.

Build check remains `npm run build`; existing final correction full regression
349 files / 1713 passed / six opt-in tests skipped and post-suite build proof
remain under Task 6-1 approved lexical compatibility correction above. No
application code changed since that proof. Focused handoff checks are not a new
whole-change final gate. Strict validation/diff/link/ledger checks are recorded
under Handoff publication checks after the candidate is verified.

Project index: 42 unique IDs, 35 Closed, three Deferred, four In progress, zero
Open. Local: four In progress. Reciprocal PIL-39–42 / ICL-1–4 statuses and links
reconciled. Existing PIL-6/36/37 deferrals unchanged and unrelated. Reconciliation
would affect ICL-2/PIL-40 coordinated captions/identity and ICL-3/PIL-41 runtime
recovery as well as ICL-1/PIL-39 and ICL-4/PIL-42 acceptance. All remain owned by
this change: 6.1 correction/acceptance, 6.2 documentation, 6.3 final audit/closure.
No Closed/Deferred transition. All three Section 6 tasks remain unchecked.

The complete prior handoff is preserved at
[historical Section 5 handoff](#superseded-handoff-phase-3-section-5-with-interim-issue-notes).

### Handoff publication checks

- `python3 /tmp/validate-pacing-handoff.py` -> exit 0. Checked every candidate
  handoff Markdown file/anchor target, every rebased predecessor link, one active
  marker in the candidate, correct branch/build/next-task fields, 16 checked /
  three pending task boxes and exact 6.1–6.3 pending state. Reconciled all 42
  unique project index IDs, status counts, ICL-1–4 / PIL-39–42 reciprocal
  links/statuses and relevant current evidence links. Project 35 Closed / three
  Deferred / four In progress; local four In progress. No status changes.
- `openspec validate add-natural-scene-pauses --strict` -> exit 0.
- `git diff --check` -> exit 0.
- Candidate written to `handoff.next.md` and verified before atomic replacement
  of `handoff.md`; complete predecessor preserved above with historical markers
  and verified relative-link rebasing. Only current `handoff.md` selects resume.
- No application code, source project or task checkbox changed for this handoff.
  Focused checks 107 passed; prior 1713-test full regression/build stays identified
  with its original scope. No new final gate or reconciliation success claimed.

## Approved script-word reconciliation checkpoint

2026-10-24: user answered “it does” to the concrete
[reconciliation proposal](../script-word-reconciliation-proposal.md). Approved
raw/effective envelope, shared resolver, isolated contextual substitutions, cached
refresh mode, warning, history and identity obligations. Existing Phase 3 scope,
test directory and build remain unchanged; no bounded batch. Canonical design,
lexical contract and delta scenarios updated before behavior implementation.
All ICL-1–4 / PIL-39–42 remain In progress with 6.1/6.2/6.3 ownership.

## Task 6-1 script-word reconciliation implementation

Classification: behavior; completion level: runtime capability for the corrective
caption/timing path, not completed real-project pacing acceptance. User approval
is [the concrete checkpoint](../script-word-reconciliation-proposal.md). All
three Section 6 tasks remain pending. No bounded batch or new dependency.

Public RED: after adding inert exported function contracts,
`npm test -- tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts`
-> exit 1, nine failed/two passed. Assertions observed absent correction and
missing measured recovery. The prior import-only failure was scaffolding setup,
not the behavioral RED. Initial GREEN with lexical-equivalence selection ->
two files/46 passed. Cached-service RED then failed because the throwing
alignment boundary was invoked; after implementation, two selected files/16
passed (including the existing production timing service).

Public startup/source-caption RED: the production runtime test first exposed
missing source-caption correction provenance; after correction it verified
source/mapped wording and restart warning. Additional REDs observed missing
production rich provenance and duplicate-word-ID acceptance. GREEN:
`npm test -- tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts tests/28_improve-caption-phrase-grouping/production-grouping.test.ts`
-> three files/15 passed, exit 0, before adding the later duration case. Build
`npm run build` passed. No skip or timeout changes.

Scenario map: unique isolated substitution gets intended text at exactly the
original word ID/start/end/confidence; raw segments are unchanged. Missing/extra,
adjacent, ambiguous/repeated context, sentence edges, number/negation changes,
phrase-only correction, bundled correction, duplicate IDs and unsafe order
block. Existing numeric/compound representations preserve observed text.
Raw/script/envelope tampering blocks on reload. Source JSON/SRT/VTT formatting
and mapped production captions use one effective view and preserve correction
provenance. Default startup reload retains listening-review warnings. Explicit
cached refresh does not call alignment/TTS; missing/stale raw alignment blocks,
and refreshing source captions stales the previous pacing result until exports
and timeline regenerate. Ordinary source timing generation still defaults to
fresh alignment. Existing incomplete injected fixture approvals remain compatible
outside the new reconciled/cached path; that path rechecks approval/audio/timing.

Implementation/public surface inventory:
- `src/shared/speech-lexical-equivalence.ts` owns the shared existing number/
  compound grammar; the timeline module retains compatibility exports.
- `src/narration/script-word-reconciliation.ts` exports the pure resolver and
  persisted-envelope validator, `resolved | blocked`. Immutable timing segments
  retain raw recognition. Optional schema-1/algorithm-1 reconciliation binds raw
  timing hash, ordered approved-text hash and measured correction/context IDs.
- Production timing generation accepts optional alignmentMode `generate |
  reuse-current`. Existing generated/blocked and ready/stale/blocked statuses
  remain. Optional effectiveSegments is separate from the raw timing document.
  Default and standalone readers validate a persisted envelope against raw
  timing and narration wording before applying it. Reads write nothing.
- Source-caption service/typed timing command accepts the same optional mode;
  source and production rich JSON retain the envelope, caption text comes from
  effective measured units, and source caption binding prevents legacy raw
  exports from silently supplying current corrected production.
- Default timing storage preserves prior timing under content-addressed
  `artifacts/narration/timing-history/` before active replacement. Existing
  source caption/version history, package members and approvals remain separate.
- Existing narration-stage warning presentation exposes intended caption
  corrections and explicitly requires listening review of spoken audio. No new
  screen, provider, binary, credential, port, environment variable or model call.

Broader selected regression initially found an unhandled duplicate timing read
when a source WAV was absent and a compatibility regression in injected fixture
approvals. Corrected the missing-file read to retain structured recovery and
restricted the new approval rechecks to reconciled/cached behavior. Existing
pacing-service runtime 15 tests and production-grouping two tests passed after
correction; test assertions and production safety requirements were retained.

### Verified native-frame duration compatibility

The first actual disposable-copy retry passed reconciliation/source exports,
then exposed stored FFprobe duration 21.354667s versus native PCM duration
21.354666666…s. Planner admission is 1e-7s; serialized probe precision is six
decimals. Public route RED for a WAV with 125761 frames at 24kHz reproduced the
rejection. Runtime now resolves rounded duration against the actual contained,
hash-verified WAV frame count, accepting at most 0.5 microseconds of decimal
representation difference. Planner/sample/quiet tolerances are unchanged.
Source state and raw alignment are not rewritten. Timing input metadata uses
the same sample clock; mapped media still independently verifies all frames.

`npm test -- tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-runtime-inputs.test.ts`
-> two files/three tests passed, exit 0, 9.88s. `npm run build` -> exit 0.
The first invocation exposed a missing helper import/signature and cleanup
masked the error with ENOTEMPTY; fixed the invocation's application import/type
errors, removed only the owned temporary root and retained unchanged limits.

## Task 6-1 current real-project acoustic blocker

Actual commands (original external project read-only, disposable /tmp copy):
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-double-slit-acceptance.mts --reconcile-script-words`
  -> recipe exit 0, cached captions generated/source exports succeeded, timeline
  explicitly blocked on duration precision. Retained separate historical report.
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-double-slit-acceptance.mts --reconciled-sample-clock`
  -> recipe exit 0, cached captions generated/source exports succeeded, default
  1.0s timeline explicitly blocked at scene-1 / hook / script-hook with
  unsafe-scene-boundary: acoustic evidence conflicts with aligned silence.
  Recipe exit 0 is not timeline success. No 0.9/1.2 success or previews claimed.

[Actual runtime report](double-slit/reconciled-sample-clock/acceptance-report.json)
proves all 663 original files unchanged and copy cleanup. Throwing provider and
alignment adapters prove cached refresh/retuning does not initialize models.
[Raw-preservation proof](double-slit/reconciled-sample-clock/raw-preservation-proof.json)
independently checks six complete raw timing segments identical to originals,
including IDs/text/times/confidence, and all six original WAV hashes matching
cached-refresh bindings. Saved speech-timing.json adds only the reconciliation
envelope. Correct intended captions do not prove correct spoken audio.

Read-only diagnostic commands:
- `node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-acoustic-investigation.mts`
  -> exit 0, 14 complete-thought semantic boundaries matched.
- `python3 openspec/changes/add-natural-scene-pauses/evidence/phase-3-acoustic-investigation.py`
  -> exit 0, independent native PCM analysis, original audio hashes unchanged.

[Acoustic evidence](double-slit/acoustic-investigation/report.json) and native
scene-1→2 / scene-3→4 WAV excerpts show every nonempty aligned gap contains
above-0.001 samples. Scene-3→4: nominal gap 0.5s, peak 0.374847, longest quiet
0.450542s. Three boundaries have touching measured ranges and zero gap. Current
algorithm correctly rejects these inputs; longest quiet alone does not establish
safe complete-thought/phoneme ownership. No detector/word-guard weakening,
source timing repair or silent project-specific exception was applied.

[Proposed separate timing decision](../acoustic-boundary-refinement-proposal.md)
records why acoustic speech-edge refinement and caption mapping need an explicit
contract. ICL-1/PIL-39: safe speech edges; ICL-2/PIL-40: effective caption/map
coherence; ICL-3/PIL-41: recovery; ICL-4/PIL-42: actual previews. All In progress,
6.1 owns the correction/acceptance decision; 6.2/6.3 remain later owners. No
Closed/Deferred transition, final integration gate or completed task 6.1 claim.

### Regression corrections and verification limits

The first full-suite attempt inside the sandbox was stopped with SIGINT after
local-socket EPERM and subprocess wrapper failures; it is not gate proof.
`npm test -- --maxWorkers=2` outside sandbox -> exit 1, 348 files passed / three
failed / five existing opt-in files skipped; 1723 passed / four failed / six
existing opt-in tests skipped. Failures: two existing five-second native-media
cases timed out under concurrency, an emoji-only timed unit crashed the shared
lexical matcher, and the mounted caption-failure recovery workflow regressed.
This result is retained in `/tmp/reconciliation-full-tests-unsandboxed.log`;
its failure scope/counts are durable here. No timeout was raised.

Corrective behavior stays inside task 6.1: lexical correspondence omits
nonlexical timed units from comparison but retains their original IDs/text/times
for formatting; unchanged exact/numeric recognition remains on the established
formatter/recovery path. Correction candidates still require unique IDs and
valid measured ordering. The existing emoji/publication test and mounted
caption-failure test are public RED regressions; no assertions were weakened.
A separate new public check also exposed an unhandled missing source WAV while
reading correction warnings. Warnings now persist with successful source-caption
state as `script-word-reconciled`, survive reload without another timing read,
and retain the existing stale/media recovery when audio is missing.

Ordinary timing generation now leaves unrelated approval reads on their prior
path; the new cached/reconciled path alone rechecks script approval before
caption publication. An isolated pristine HEAD copy under `/tmp` confirmed the
mounted workflow baseline; its restored current-tree check passed unchanged.
The disposable baseline directory is owned verification output, never a branch
switch or modification of the user's chosen branch.

Current focused checks:
- `npm test -- tests/29_add-natural-scene-pauses/reconciliation-runtime.test.ts tests/29_add-natural-scene-pauses/script-word-reconciliation.test.ts tests/29_add-natural-scene-pauses/pacing-media.test.ts tests/26_align-caption-quality-contracts/caption-publication-integration.test.ts --maxWorkers=1`
  -> four files/30 passed, exit 0, 24.75s. Native-media cases pass serially with
  the original five-second limits. Source/mapped captions, restart warning,
  cached/no-model refresh, raw/envelope safety and exact native frames pass.
- `npm test -- tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx`
  -> one file/one test passed, exit 0, 5.59s, restoring the existing mounted
  dense-failure/reload/retry/export/timeline workflow without frontend edits.

Root public exports now include `reconcileScriptSpeechTiming`,
`resolveReconciledSpeechTiming`, their input/result types,
`SpeechTimingCorrection`, `SpeechTimingReconciliation` and
`GenerateSubtitleTimingInput`. No existing operation/status literal is removed.
`PacingMediaAdapter.inspectSource` reuses the established contained/hash-verified
WAV parser for exact sample-clock metadata; it does not create a new tool or
configuration seam. Further full regression/build proof follows below; no task
6.3 or final integration closure is inferred from this correction pass.

## Superseded handoff Phase 3 before script-word reconciliation

Historical only. Preserves the complete previous issue handoff, with relative
links rebased from the change directory to this evidence directory.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
# Phase 3 Mid-Phase Handoff — INCOMPLETE
> User-requested issue handoff during task 6.1. Section 5 is complete;
> Section 6 has started and remains incomplete. This is not phase completion.

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` / `add-natural-scene-pauses`.
**Trigger/user choice:** On 2026-10-24 user chose a fresh-session handoff rather than finishing 6.1: “Ok, then do the handoff notes”. Stop after writing notes; do not start reconciliation now.
**Boundary assessment:** Long implementation/investigation plus upcoming reconciliation seam and real previews favor a fresh session; user reported session-budget pressure. Exact proof/contracts and proposed next direction are recoverable. [Detailed assessment](phase-3.md#section-6-user-selected-mid-phase-handoff).
**Progress:** 16/19 overall · Phase 3: 3/6 · Phases 1–2 complete.
**Completed section:** 5 — Frozen package authoring and execution.
**Current section:** 6 — Practical acceptance, documentation and closure (started, not complete).
**Last completed task:** 5.3 — Real rendered same-WAV/cross-section fixture proof.
**Next task:** Continue 6.1. First formalize the narrow script-word reconciliation contract described below, then public RED/implementation/verification, then reported-project 0.9/1.0/1.2 previews including scene 3 → 4. Do not mark 6.1 done from unit/full-suite passes alone.
**Pending later tasks:** 6.2 documentation; 6.3 full checks, public/dependency/configuration audits and actual integration closure.
**Test directory:** `tests/29_add-natural-scene-pauses/`.
**Build check:** `npm run build` — unchanged approved command; passed after final compatibility correction, with no application-code change since. [Exact proof](phase-3.md#task-6-1-approved-lexical-compatibility-correction).

**Scope/approval:** Existing Phase 3 Sections 5–6 and interfaces approved (“it does”); [approval](phase-3.md#approved-phase-3-interfaces). User subsequently authorized general compatibility work (“continue as you see fit”). Reuse unchanged approval on verified resume; no bounded batch approved. Proposed script-word reconciliation is not implemented and has not yet had its concrete persisted/interface contract checkpoint. Follow that checkpoint only for the new material seam; do not re-ask settled pause defaults or phase scope.

**What works now:** Automatic complete-thought/PCM-verified scene pauses, canonical source/production mapping, independent visual lead-in, paced chunks/captions, default route/command/UI, authoring/import/approval/frozen execution are implemented. Section 5 real speech fixture render proves silence, visual frames, native samples and captions. It used Path of Exile excerpts, not the reported double-slit inputs. Do not claim universal input acceptance or a completed whole-change gate.

**Current blocker and proposed next step:**
- Original project: `/mnt/e/Video_Projects/double-slit-experiment-explained`, project ID `de7d6bdf-8c7a-49e6-b3a2-3036c797f79e`. Use disposable copies only. All 663 original files were proven unchanged and owned temporary roots cleaned.
- Current default production generation passes all six numeric/compound discrepancies and blocks at scene-13 / `script-competing-interpretations`: script “what”, raw transcription and JSON/SRT/VTT “with”, word `word-script-competing-interpretations-19-4`, 47.30–47.60s.
- Both fresh alignment and default source-segment regeneration reproduced the mismatch; regenerated WAV is byte-identical. Repeating those operations is not an established repair. User tentatively heard “with”; do not present this as conclusive audio diagnosis.
- Preferred next design: approved script supplies intended caption words, alignment supplies timestamps. Correct a uniquely context-matched one-word substitution using its existing measured timestamp; preserve immutable raw recognition and correction provenance. Captions and pacing consume one reconciled view. Keep missing/extra/ambiguous words blocked. Do not hard-code what/with, invent timing, silently alter audio, or merely change SRT/relax the pacing checker.
- **Not implemented:** reconciliation module/schema, raw-versus-reconciled storage/identity/freshness, consistent caption/pacing consumption. Current design/spec/lexical contract still blocks genuine substitutions. Update those artifacts and settle the new boundary before behavior edits. [Complete proposed direction and proof plan](phase-3.md#script-word-reconciliation-direction--proposed-not-implemented).
- This is a focused pipeline correction, not an architecture rewrite. Correcting caption words does not prove spoken audio matches the script. After correction, other real-project PCM/caption issues may still emerge; preserve checks rather than assume acceptance.

**Focused verification — rerun on resume:**
- `npm test -- tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-silence.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts tests/29_add-natural-scene-pauses/pacing-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=1` outside sandbox → six files / 107 tests passed, no skips, 9.05s. [Current proof](phase-3.md#current-focused-handoff-verification).
- `openspec validate add-natural-scene-pauses --strict` and `git diff --check` — artifact checks, not a final integration gate.
- Actual runtime/producer/model/render smokes require outside-sandbox execution in this environment; prefer `/tmp`, clean owned workspaces, never overlap heavy smokes with suites, never silently raise timeouts. Prior unchanged-limit timeout recoveries and AAC codec findings remain documented.

**Implemented corrections during partial 6.1:**
- Word timestamps are validated against media and segment-wide order, independently of phrase containers. Genuine negative/overlap/out-of-media errors still block. [Public RED/GREEN](phase-3.md#task-6-1-approved-word-timing-correction).
- Internal [pacing-lexical-equivalence.ts](../../../../src/timeline/pacing-lexical-equivalence.ts) maps bounded digit/English integers/ordinals 0–9999, four-digit year readings and explicit reviewed `photoelectric`/`photo electric` spelling to original measured units. Handles bundled entries and hyphenated number words. No global fuzzy/percentage rule. [Approved current contract](../lexical-matching-proposal.md).
- [Semantic matcher](../../../../src/timeline/scene-speech-boundaries.ts) uses approved-coordinate correspondence for complete thoughts/scene ownership; preserves original measured IDs/endpoints and strict script/storyboard agreement. Genuine substitutions still block with actual scene/section and observed/approved text/ID/time.
- [Tests](../../../../tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts) and expanded boundary tests cover accepted equivalents, unchanged caption/source provenance and rejected ambiguous/incorrect forms. Final correction regression: 349 files / 1713 tests passed, six existing opt-in tests skipped; post-suite build/strict validation/diff passed. [Detailed correction evidence, failures and runtime reports](phase-3.md#task-6-1-approved-lexical-compatibility-correction). This is not final task 6.3 closure.

**Binding Section 5/public contracts:**
- ONE [typed policy](../../../../src/timeline/scene-pacing-policy.ts): total scene silence 1.0s, requested incoming visual lead-in 0.4s, algorithm 1. Default startup and runtime factory use it; typed generation override does not change normal selected-policy readiness. No env var or settings screen. Retain 1.0 absent user-directed tuning.
- [Canonical schema-1 plan](../../../../src/timeline/scene-pacing-plan.ts): ordered half-open source sample ranges exactly once; independent `sceneVisibility`; explicit policy `insertedSilences`; optional full-duration `editorialIntervals`. Use [mapPacingSourceTime](../../../../src/timeline/scene-pacing-planner.ts) with start/end edge semantics and 1e-7-second precision. Never reconstruct raw cumulative offsets. Original WAVs, alignment, narration state and source exports remain on the source clock.
- Preserve the user-approved editorial contract: 0.62 natural + 0.5 requested editorial = 1.12 total, no top-up. Retain full editorial IDs/kinds/durations/order, including trailing beats. Automatic pauses remain internal scene-only pauses. [Approval/contract](phase-2.md#task-4-1-approved-editorial-interval-contract).
- `sourceRanges[].derivedMedia` identifies executable immutable PCM chunks. Spoken-span `audioArtifactRef` / range `sourceAudioArtifactRef` still identify original media. Production captions bind both `timeline.inputs.captions` and `pacing.productionCaptions`; source export identities remain under `pacing.sourceInputs`. Never remap mapped cues or overwrite source inputs.
- [Publisher](../../../../src/timeline/pacing-successor-publication.ts) adds deterministic [chunk registrations](../../../../src/timeline/pacing-artifacts.ts): `production-pacing-audio-<raw-hash>`, type `paced-narration-audio`. Existing schema-1 journal backs up project.json and owns registration rollback/restart. Registration hashes use workspace UTF-8 hashing; derived/member hashes use raw bytes. Explicit generation can upgrade older paced successors missing chunk registrations only after existing timeline/export/media checks pass. Retain immutable history and never steal `.render-package-visuals.lock`.
- [Request builder](../../../../src/production-workflow/production-package-request-builder.ts) pins all derived inputs. [Producer inspection](../../../../src/production-workflow/render-package-visual-producer.ts) exposes optional `pacing?: ScenePacingPlan`, keeping existing current/blocked/conflict and saved/unchanged discriminants and six upstream identities. Stale requests require application refresh; producer cannot edit upstream JSON.
- [Package contracts](../../../../src/render-package/index.ts): optional current-upstream `pacing?: RenderPackagePacingInputs` contains plan, cue IDs/text and subtitle byte hashes. [Current reader](../../../../src/render-package/pacing-package-inputs.ts) rechecks mapped export identity. `RenderPackageInputReaderDependencies.pacingInspector?` is required for current paced input; missing injection blocks actionably. [Production factory](../../../../src/render-package/production-render-package-adapters.ts) registers the actual inspector for default startup. Root exports include `createPacingPackagePlacementInspector`, `RenderPackagePacingInputs`, `RenderPackagePacingInspector`.
- [Placement inspector](../../../../src/render-package/pacing-package-placement.ts) returns issue arrays; new issue `pacing-placement-mismatch`, recovery `regenerate-render-package`. It reads actual reachable HTML/template trees and inspected members, resolves nested scene/caption clocks and package-relative paths, and requires explicit canonical IDs/times/track registration. Direct host-root narration uses `data-source-range-id` and `trackId: rangeId`, exact chunk hash, zero gain/no trim. Scenes use `data-scene-id` and `sceneVisibility`; captions use `data-cue-id`, mapped global intervals and exact text. Missing/duplicate/unverifiable declarations and recognized authored dynamic scheduling block. This is static contract validation, not a general JavaScript/CSS sandbox; real rendering is independent proof. Manifest stays `video-render-package.v1`.
- [Package input reader](../../../../src/render-package/render-package-input-reader.ts) preserves stale-upstream handling before current-plan placement checks. Existing exhaustive inventory intentionally blocks approved retry while undeclared successor files remain; removing only owned rejected candidate files restores the same approved bytes. Do not weaken inventory or rewrite approved members. Handoff issues retain their existing DTO shape; exact recovery is asserted separately at package-service boundary.
- [Quality reader](../../../../src/quality/production-quality-runtime.ts) consumes exact pacing caption mappings/visibility and retains legacy midpoint behavior. [Renderer planning](../../../../src/render/storyboard-renderer-service.ts) uses independent visibility for scene/image/generated layers and mapped caption intervals. Source formatting/stage measured totals intentionally remain source-clock data.
- [Producer guidance](../../../../.codex/skills/video-render-package/SKILL.md), contract/command references and [finalizer](../../../../.codex/skills/video-render-package/scripts/finalize-manifest.ts) consume the same chunks/clocks. Finalizer checks mapped bytes and actual placements before idempotent return; import independently checks them. `.codex` writes require sandbox escalation in this environment; the approved task authorizes these scoped edits.
- Phase 2 startup/route/command/stage/UI contracts remain binding: cached current timing, no TTS/alignment invocation for pause-only generation; durable scene/caption blockers at `artifacts/production-timeline/pacing-blocker.json`; `prepare-package` navigation; immutable approval/history; recoverable pending/committed/rolled-back journals. Exact inventories are Required context below.


**Required context:**
- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md), [planning audit](../planning-audit.md), [current lexical contract](../lexical-matching-proposal.md), [local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md) and relevant PIL-39–42 blocks. Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`; project archive `planning/integration-ledger-closed.md` by index, not wholesale.
- Complete capability specs: [timeline](../specs/production-timeline/spec.md), [narration](../specs/narration-subtitle-pipeline/spec.md), [package lifecycle](../specs/render-package-lifecycle/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md). Raw/reconciled change must not silently override existing contracts.
- [Proposed reconciliation direction](phase-3.md#script-word-reconciliation-direction--proposed-not-implemented), [current handoff assessment/proof](phase-3.md#section-6-user-selected-mid-phase-handoff), [compatibility correction](phase-3.md#task-6-1-approved-lexical-compatibility-correction), [source recovery failure](phase-3.md#task-6-1-default-source-regeneration-recovery).
- [Phase 1 mandatory public inventory](phase-1.md#phase-1-public-surface-and-integration-audit), [Phase 2 mandatory public inventory](phase-2.md#phase-2-public-surface-and-integration-audit), [Phase 3 approved interfaces](phase-3.md#approved-phase-3-interfaces). Preserve exact operations/discriminants and source/publication/runtime/package invariants; current summaries supplement them.
- Existing boundaries for next work: `src/narration/production-speech-timing-service.ts`, `speech-alignment-adapter.ts`, `speech-timing.ts`, `caption-formatter.ts`, `narration-subtitle-service.ts`; `scripts/alignment_worker.py`; `src/timeline/{scene-speech-boundaries,pacing-lexical-equivalence,pacing-captions,timeline-input-reader,production-timeline-runtime}.ts`. Review source identities/export freshness, history and model-call invariants before changing reconciliation ownership.

**Supporting evidence and retained artifacts:**
- [Task 5.1](phase-3.md#task-5-1), [5.2](phase-3.md#task-5-2), [5.3](phase-3.md#task-5-3); [real fixture preview](render-fixture/preview.mp4), [sample/caption/media proof](render-fixture/proof.json), [decoded speech](render-fixture/decoded-speech-proof.json), [codec control](render-fixture/codec-control.json), [saved render recipe](phase-3-render-smoke.mts), [audio check](phase-3-audio-proof.mts).
- [Actual source/route/restart/history proof](phase-2.md#task-4-3), [factory correction](phase-2.md#task-4-1-runtime-factory-correction), [mounted policy/recovery proof](phase-2.md#task-4-2).
- [Double-slit operation recipe](phase-3-double-slit-acceptance.mts), [latest strict runtime report and source hashes](double-slit/compatible-equivalence/acceptance-report.json), [real source regeneration report](double-slit/regenerated-source-segment/acceptance-report.json), [fresh alignment](double-slit/regenerated-source-segment/speech-timing.json), [regenerated WAV](double-slit/regenerated-source-segment/script-competing-interpretations.wav).
- [Lexical comparison](double-slit/lexical-investigation/report.json), [11-second source excerpt](double-slit/lexical-investigation/what-with-context.wav): disputed word at excerpt 4.30–4.60s. Earlier separate report directories retain each failure; do not overwrite historical evidence on retry.
- [Complete superseded handoff](phase-3.md#superseded-handoff-phase-3-section-5-with-interim-issue-notes) is historical only. Current file is the sole resume authority.

**Integration ledger state:** 42 project IDs: 35 Closed, three Deferred, four In progress, zero Open. Local ICL-1–4 all In progress, reciprocal PIL-39–42 links/statuses agree. Unrelated PIL-6/36/37 retain existing handoff/video/source-upload triggers. No Closed/Deferred transition.
**Remaining owners:**
- ICL-1/PIL-39: 6.1 real-project safe pacing/listening/sample/hash acceptance; 6.2 tool/policy/storage setup; 6.3 final closure.
- ICL-2/PIL-40: coordinated source/reconciled/production caption and timeline identities/freshness/publication/history in 6.1 corrective integration and 6.3 final audit. Preserve exact later ownership if any boundary is staged.
- ICL-3/PIL-41: reconciliation recovery/default service/UI correctness in 6.1 if touched; 6.2 documentation; 6.3 startup/command/UI/configuration audit.
- ICL-4/PIL-42: 6.1 actual reported 0.9/1.0/1.2 previews and scene 3 → 4; 6.2 successor package/approval/render docs; 6.3 final lifecycle/render closure.

All changes remain uncommitted. No original external project/audio/approval/package bytes changed; intended review artifacts retained in evidence, owned disposable runtime roots cleaned. No dev-server/PID changes remain. Do not suggest archive/full completion until 6.1–6.3 and required final gate pass.

**Resume:** Clear context → `$openspec-apply-change add-natural-scene-pauses`. Verify this incomplete Phase 3 handoff and focused checks; retain existing approval/build command; continue task 6.1 from the proposed reconciliation contract, not from another identical TTS/alignment rerun.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->

## Current reconciliation regression verification

`npm test -- --maxWorkers=1` outside sandbox -> exit 0: 351 files passed,
five existing opt-in files skipped; 1727 tests passed, six existing opt-in
tests skipped (1733 total), 473.51s. No timeout changes. Supplemental log:
`/tmp/reconciliation-full-tests-serial.log`. The prior two-worker media timeouts
pass serially with original limits; both caption compatibility regressions and
the original mounted recovery test pass. This verifies the corrective code,
not real-project preview acceptance or the still-pending task 6.3 final gate.

No functional application edits followed this run. The last source-only cleanup
removed an extra blank line at EOF and `git diff --check` passed. Source tree
remains on the user-authorized `add-natural-scene-pauses-2` branch; all changes
are uncommitted. Current handoff preserves the prior complete handoff in this
file with rebased links. Programmatic current-state checks verified 54 current
Markdown file/anchor links, exactly one active incomplete Phase 3 marker,
branch/build continuity, 16 checked/three pending tasks, 42 unique project IDs
and reciprocal ICL-1–4/PIL-39–42 links/statuses. Project counts remain 35 Closed,
three Deferred, four In progress, zero Open; local four In progress. No status
transition or archive/full-completion suggestion.

The independently requested next decision is acoustic refinement design versus
upstream alignment correction. The approved reconciliation checkpoint does not
approve moving measured word edges or weakening phoneme guards. Retain the
precise blocked timeline result and proposed acoustic contract until resolved.

Post-suite `npm run build`, `openspec validate add-natural-scene-pauses --strict`
and `git diff --check` -> exit 0. No source changes after the passing serial
regression. Owned disposable runtime copies and the baseline checkout were
cleaned; retained evidence is intentional. No dev-server/PID changes remain.

## Superseded handoff Phase 3 before completed-issue clarification

Historical incomplete Phase 3 issue record; replaced at the user's request
with explicit completed-issue status and fresh-session next-blocker guidance.
Relative links are rebased from the change directory.

<!-- HISTORICAL-MID-PHASE-HANDOFF:3 -->
# Phase 3 issue resume — INCOMPLETE

**Change/schema/branch:** `add-natural-scene-pauses` / `spec-driven` /
`add-natural-scene-pauses-2` (explicitly chosen by the user).
**Progress:** 16/19 overall; Phase 3 3/6. Section 5 is complete. Section 6 is
incomplete; tasks 6.1–6.3 remain pending. This is an issue pause within 6.1,
not phase completion or a new section-continuation decision.
**Next task:** resolve the separate acoustic timing decision in
[the concrete findings/proposal](../acoustic-boundary-refinement-proposal.md),
then continue 6.1's actual 0.9/1.0/1.2 preview acceptance. Do not repeat identical
TTS/alignment recovery, claim preview success or weaken guards without approval.
**Build check:** `npm run build` — unchanged approved command; passed after the serial regression. Strict OpenSpec validation and diff check also passed.
**Test directory:** `tests/29_add-natural-scene-pauses/`.
**Scope/approval:** Phase 3 Sections 5–6 and prior interfaces remain approved.
User approved [script-word reconciliation](../script-word-reconciliation-proposal.md)
with “it does” on 2026-10-24. That contract is now implemented. Acoustic boundary
refinement is a new, unapproved material timing/phoneme/caption decision. No batch.

## Implemented corrective behavior

- Narration-owned pure `reconcileScriptSpeechTiming` / `resolveReconciledSpeechTiming`
  use one shared bounded number/compound matcher, plus only the approved isolated
  one-to-one substitution family. Two matching lexical tokens on each side in
  one sentence and unique surrounding context are required. Numeric/negation,
  missing/extra, adjacent, ambiguous, phrase-only and bundled corrections block.
- `SpeechTimingFile.segments` stays raw. Optional schema-1/algorithm-1
  `reconciliation` binds rawTimingHash, approvedTextHash, corrections and original
  measured/context IDs/text/times. Reads revalidate provenance before applying a
  copy; optional `effectiveSegments` never replaces persisted raw recognition.
  Nonlexical timed units survive unchanged. Existing no-correction formatting
  recovery owns unchanged invalid/dense timing; actual corrections require safe
  ordered measured ranges/unique IDs. No new timestamps/confidence or audio repair.
- Existing source-caption service and typed narration timing command accept
  optional `alignmentMode: generate | reuse-current`, default generate unchanged.
  Cached refresh requires current verified raw alignment and never falls back to
  a model. Reconciled/cached publication rechecks approval/audio/timing. Default
  source storage preserves prior timing in `artifacts/narration/timing-history/`.
- Source and mapped rich JSON retain correction provenance; strict scene matching
  and production captions use the same validated effective words. Source caption
  provenance must match current reconciliation. Source refresh stales prior paced
  outputs; normal export/timeline/successor-package approval remains required.
- Successful source state persists `script-word-reconciled` listening-review
  warnings, so reload works without extra stage timing reads. Intended caption
  correction does not prove the spoken word matches the script. Missing audio
  still yields existing stale/media recovery.
- `PacingMediaAdapter.inspectSource` verifies native WAV frames for rounded
  six-decimal duration metadata. Runtime uses actual frame/sample-rate duration
  for its input view, accepting at most 0.5 microseconds of probe representation
  difference. Original state/timing remains unchanged. Sample/planner/quiet
  tolerances and source byte coverage are unchanged.

## Current blocker and evidence

Original external project `/mnt/e/Video_Projects/double-slit-experiment-explained`,
ID `de7d6bdf-8c7a-49e6-b3a2-3036c797f79e`: disposable copies only. Actual cached
source-caption refresh/export succeeds, all numeric/compound differences and
what/with reconciliation pass, then normal default 1.0s generation blocks with
unsafe-scene-boundary at scene-1 / hook: sound occupies the aligned silence.
All 663 original files remain unchanged; owned runtime copies are cleaned.

[Raw preservation](double-slit/reconciled-sample-clock/raw-preservation-proof.json)
proves all six raw timing segments identical and audio hashes unchanged.
[Runtime report](double-slit/reconciled-sample-clock/acceptance-report.json)
records the real blocked result; recipe exit 0 is not timeline success.
[Acoustic diagnosis](double-slit/acoustic-investigation/report.json)
finds 14 semantic boundaries, above-threshold samples in every nonempty nominal
gap, and three touching measured word ranges with zero gap. Scene 3→4: nominal
0.50s gap, peak 0.374847 versus threshold 0.001, longest quiet 0.450542s.
Longest quiet alone is not proof of complete-thought/phoneme ownership. Safe
refinement, protection of actual phonemes and caption mapping across measured
word ranges need a separate contract. 0.9/1.2 previews remain unproven.

## Verification and ledger state

Current regression: `npm test -- --maxWorkers=1` outside sandbox passed
351 files / 1727 tests; five opt-in files / six opt-in tests skipped (473.51s).
Original timeouts unchanged. Current focused corrective evidence includes
four files/30 tests and the separately passing mounted caption recovery workflow.
Earlier sandbox restriction, concurrent media timeouts and caption regressions
are historical, resolved and retained in evidence; they do not establish a gate.
[Exact current regression proof](phase-3.md#current-reconciliation-regression-verification).
[Corrective scenario proof](phase-3.md#task-6-1-script-word-reconciliation-implementation).
[Actual blocker](phase-3.md#task-6-1-current-real-project-acoustic-blocker).
This is corrective regression proof, not task 6.3 or final integration closure.

Project index `planning/integration-ledger.md`: 42 IDs, 35 Closed, three Deferred,
four In progress, zero Open. Archive `planning/integration-ledger-closed.md`.
Local `integration-ledger.md`: ICL-1–4 In progress, reciprocal PIL-39–42 agree.
Remaining owners: 6.1 acoustic/caption safety and actual previews; 6.2 setup and
workflow documentation; 6.3 full audit/integration closure. No status transition.
Unrelated PIL-6/36/37 deferrals retain their named triggers.

## Required context

Read complete tasks/phase plan, proposal/design, all four delta capability specs,
[approved reconciliation](../script-word-reconciliation-proposal.md),
[new acoustic decision](../acoustic-boundary-refinement-proposal.md),
[lexical contract](../lexical-matching-proposal.md), [planning audit](../planning-audit.md),
[local ledger](../integration-ledger.md) and relevant PIL-39–42 project records.
Shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Still-binding inventories: [Phase 1](phase-1.md#phase-1-public-surface-and-integration-audit),
[Phase 2](phase-2.md#phase-2-public-surface-and-integration-audit),
[approved Phase 3](phase-3.md#approved-phase-3-interfaces),
[package authoring](phase-3.md#task-5-1),
[actual placement](phase-3.md#task-5-2) and
[real fixture](phase-3.md#task-5-3). Default remains 1.0s total silence /
0.4s lead-in / pacing algorithm 1. Preserve full editorial intervals, canonical
sample ranges/maps and independent sceneVisibility, original WAVs, source clocks,
production caption identity, journal/lock/restart rules and approved package bytes.
Section 5's real rendered fixture used Path of Exile excerpts, not double-slit.

Review `src/narration/{script-word-reconciliation,production-speech-timing-service,
narration-subtitle-service,speech-timing}.ts`, `src/shared/speech-lexical-equivalence.ts`,
`src/timeline/{production-timeline-runtime,pacing-captions,pacing-media-adapter,
scene-speech-boundaries,scene-silence-planner,scene-pacing-planner}.ts` and root
exports. Further acoustic work must preserve raw alignment and settle the
phoneme/word-guard/caption seam explicitly.

On resume rerun the existing six-file handoff selection plus
`script-word-reconciliation.test.ts` and `reconciliation-runtime.test.ts` under
the same test directory, with `--maxWorkers=1`; expected 121 tests. Run native
media and HTTP/subprocess suites outside the sandbox as needed; keep smoke roots
under /tmp, never overlap heavy smokes with suites or silently raise timeouts.
The full preceding handoff is preserved in
[evidence](phase-3.md#superseded-handoff-phase-3-before-script-word-reconciliation).
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:3 -->

## User-requested completed-issue handoff clarification

2026-10-24: user asked to mark the previous wording mismatch issues done and
prepare a fresh-session handoff with the next blocker and proposed solution.
Documentation-only update: current handoff explicitly closes the what/with,
shared-caption-view, cached/no-model refresh, raw preservation and related
compatibility issues. No task 6.1 checkbox or ledger status is falsely closed;
progress stays 16/19 because acoustic placement/previews remain unfinished.

The acoustic proposal now contains a fresh-session work plan covering semantic
anchors, bounded PCM resolution, phoneme ambiguity, touching timestamps, derived
timing/caption provenance, algorithm versioning and actual acceptance. It records
unknown search/displacement/safety decisions as unapproved, recommends revising
the existing change artifacts before applying, and preserves existing defaults
and prior interface approvals. The user authorized these handoff notes, not an
unreviewed acoustic implementation or a new model dependency.

Previous complete handoff is retained under
[Superseded handoff Phase 3 before completed-issue clarification](#superseded-handoff-phase-3-before-completed-issue-clarification),
with relative links rebased. Candidate links/anchors, single active marker,
branch/build continuity, completed-issue labels and unchanged 16/19 task counts
were checked before replacement. No application edits or runtime rechecks were
needed; the existing 1727-test/build proof remains unchanged.
