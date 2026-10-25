# Acoustic boundary refinement — decision required

Status: the independent timing contract is now approved. Tasks 6.0a–c are
complete; runtime task 6.0d is partly implemented and remains unchecked.
Task 6.1 previews remain incomplete. Use the [current handoff](handoff.md) and
[approved contract](acoustic-implementation-contract.md) for current execution.
The diagnosis/recommended work plan below is historical context, not a request
to redo the completed design, wording reconciliation or boundary/caption work.

Current review: [native-window findings and staged amendment](acoustic-amendment-review.md).
All 14 boundaries were inspected in bounded expanded windows. Candidate silence
exists, but ownership remains unverified, and two touching-range candidates end
more than 300 ms after the incoming measured start. The review recommends
evaluating independent speech-edge evidence before runtime refinement; it does
not approve a new provider or automatic endpoint movement.

## Actual runtime finding

Provider-free source-caption refresh succeeds on the disposable double-slit
copy. Original raw timing/audio remain intact and correction provenance records
“with” → intended caption “what”. The subsequent normal Generate timeline now
passes all 14 semantic scene boundaries, including scene 3 → 4. It blocks on
acoustic verification of scene 1 → 2. No preview success is claimed.

Native-sample diagnosis across all 14 semantic boundaries is retained in
[evidence](evidence/double-slit/acoustic-investigation/report.json), with
[scene 1 → 2](evidence/double-slit/acoustic-investigation/scene-1-to-scene-2.wav)
and [scene 3 → 4](evidence/double-slit/acoustic-investigation/scene-3-to-scene-4.wav)
listening excerpts. Original audio hashes are unchanged. This diagnosis is not
permission to treat the longest quiet run as an accepted speech boundary.

| Transition | Nominal aligned gap | Native peak | Longest contiguous quiet at 0.001 |
|---|---:|---:|---:|
| 1 → 2, cross-section | 0.094667s | 0.022064 | 0.053250s |
| 3 → 4, same WAV | 0.500000s | 0.374847 | 0.450542s |
| 6 → 7 | 0s | no gap samples | 0s |
| 9 → 10 | 0s | no gap samples | 0s |
| 12 → 13 | 0s | no gap samples | 0s |

The current algorithm requires *every* sample in the aligned gap to be quiet,
then protects neighboring measured word ranges with guards. All nonempty gaps
in this project contain above-threshold samples. Some transcribed words also
meet exactly at the sentence boundary, leaving no insertion point outside their
measured ranges. Repeating identical cached generation cannot resolve this.

A separate representation issue was fixed before this diagnosis: FFprobe stores
seconds to six decimals, so stored 21.354667s differs from actual native frame
count / 24000 by 0.333 microseconds. Runtime now verifies rounded metadata against
native WAV frames and uses that exact sample clock. Sample/quiet tolerances are
unchanged, original metadata remains unchanged, and a real-WAV route regression
proves exact frame coverage. This does not explain or waive the acoustic failure.

## Recommended next contract

Add independent acoustic boundary refinement for an already uniquely matched
completed thought. Preserve raw recognition and approved wording; keep acoustic
speech-edge evidence separate from caption-word recognition timestamps.

Before implementing, specify these coupled decisions in design/spec and a
concrete interface sketch:

1. How to locate a safe quiet interval belonging to that complete thought when
   sound occupies part of an aligned gap or aligned word ranges touch. A longest
   quiet run alone is not proof that the intended word/thought is complete.
2. Which evidence protects the true terminal/initial phonemes if refinement
   examines audio inside a transcriber's measured word range. Keep original
   measured timestamps immutable and retain an explicit bounded displacement
   policy; do not silently discard the existing word guards.
3. How captions map a measured word range containing the chosen split without
   spanning inserted silence or violating synchronization/readability. A safe
   cut must still leave a feasible, provenance-preserving caption allocation.
4. Version/hash the changed algorithm and persist selected native sample bounds,
   acoustic evidence and its raw-alignment/script bindings. Existing paced
   timelines become stale; approved packages remain immutable.
5. Public RED and real audio proof must cover same-WAV/cross-section boundaries,
   touching ranges, quiet phonemes, multiple candidate gaps, ambiguity, exact
   source sample preservation and no model calls for later pause retuning.

This is a timing/safety contract change, not the already approved one-to-one
caption-word correction. Keep the current rejection until that contract is
approved and verified. Do not simply raise amplitude thresholds, insert at an
unverified timestamp, overwrite raw alignment or claim the previews passed.

Alternative: retain strict acoustic rejection and introduce a separately scoped
upstream alignment correction/forced-alignment workflow that supplies verified
speech endpoints. That would require its own dependency/configuration and
provenance decisions; ordinary current regeneration reproduced the same inputs.

## Ownership and pending work

ICL-1/PIL-39 owns safe acoustic placement; ICL-2/PIL-40 owns caption/map coherence;
ICL-3/PIL-41 owns actionable recovery; ICL-4/PIL-42 owns actual previews/render.
All remain In progress. Task 6.1 owns the selected correction and real acceptance;
6.2 documentation and 6.3 final closure remain pending. Default stays 1.0s.

## Original fresh-session work plan — superseded by the approved contract

The previous what/with mismatch and its cached source-caption recovery are
**complete**. Use the current [handoff](handoff.md#completed-issues--done-do-not-reopen-without-new-evidence)
and its executed proof; do not repeat that implementation or identical source
regeneration. The acoustic approach below is recommended design work, not an
approved implementation contract or a promise that every boundary is solvable.

Keep this amendment inside `add-natural-scene-pauses`. First revise the existing
design/specs/tasks to explicitly scope the additional acoustic work and its
phase/section boundaries, then resume apply against the reviewed plan. Avoid a
separate change that would fragment this change's still-open acceptance owner.

1. **Reproduce and classify the input evidence.** Use the retained report/native
   WAV excerpts for scene 1→2 and 3→4 and inspect all three touching-range cases
   (6→7, 9→10, 12→13). The current algorithm-v1 rules are peak <=0.001 in every
   channel, >=20ms quiet and 10ms guards from measured word edges; it requires
   the entire aligned gap to pass. Quiet in only part of a gap fails today.
2. **Prototype a narration-bound acoustic resolver.** Use the existing uniquely
   matched complete thought as a semantic anchor, then inspect bounded native
   PCM around the terminal/incoming words. Return either a verified candidate
   with measured source frame bounds/evidence or an actionable ambiguous/unsafe
   result. Proposed location: a cohesive internal module beside
   `src/timeline/scene-silence-planner.ts`, using the existing PacingPcmReader.
   Finalize its input/result fields and search bounds in the interface checkpoint.
3. **Settle the safety question before coding acceptance.** A quiet closure can
   occur inside a phoneme. The nearest/longest quiet run alone is insufficient.
   Determine what proves the preceding word/thought has finished, how candidate
   ambiguity is rejected and what bounds protect phonemes when ASR word ranges
   touch or include silence. A bounded acoustic-only feasibility check may still
   reject those cases; if it cannot establish safety, bring that finding back
   before introducing an upstream alignment model/tool or manual correction.
4. **Separate raw and derived timing.** Preserve `SpeechTimingFile.segments` and
   source audio. Proposed acoustic decisions record original measured endpoints,
   refined speech/silence sample bounds, selected insertion frame, detector and
   displacement evidence, and raw/script bindings. Set explicit displacement
   limits; they are not chosen yet. Version/hash the changed pacing algorithm
   so prior paced outputs require regeneration and approved packages stay frozen.
5. **Make caption allocation consistent.** `pacing-captions.ts` currently maps
   the original word start/end through mapPacingSourceTime. A new split inside a
   measured word range would make that mapped word span inserted silence.
   Design a shared derived timing view for only the affected edge words, with
   provenance, before accepting such a split. Preserve exact word IDs/order,
   existing readability/synchronization limits and caption clearing at the scene
   switch. Block if acoustic and caption constraints cannot both be satisfied.
6. **Integrate through existing boundaries.** `scene-silence-planner.ts` owns
   verified silence and insertion; `scene-pacing-planner.ts` builds source ranges,
   pause accounting and visibility; `scene-pacing-plan.ts` stores decisions;
   `pacing-captions.ts` consumes the consistent timing. Verify publication,
   freshness, producer/package placement and quality readers when the plan
   changes. Reuse native chunks, source maps, existing routes and journals.
7. **Prove the correction.** Public RED for partial-gap sound, touching ranges,
   quiet phonemes, multiple quiet candidates, unsafe displacement and impossible
   captions. Then verify same-WAV/cross-section timing, exact-once native samples,
   source hashes and history. On disposable double-slit copies regenerate normal
   production output and create the still-pending 0.9/1.0/1.2 previews over several
   transitions including 3→4. Retain measured boundary tables and before/during/
   after visual/audio evidence. Only then finish 6.1; 6.2 docs and 6.3 final gates
   still follow. Retain the 1.0s default absent user-directed tuning.

Unresolved decisions to checkpoint: candidate search/phoneme protection,
permitted derived endpoint displacement and fallback when safety cannot be
proved; derived timing/caption/provenance schema; algorithm version/migration.
The previous wording-correction approval does not cover those timing decisions.
