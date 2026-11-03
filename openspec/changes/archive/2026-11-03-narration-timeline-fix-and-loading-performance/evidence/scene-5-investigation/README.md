# Scene 5 → 6 acoustic boundary investigation and 500ms verification

Date: 2026-11-02. Source revision: `f9b50bf0325572a17dfe088189c74de5e901299d`.
The original investigation below used the 400ms policy and changed no application
code. The subsequent user-authorized 500ms change and verification are recorded
in the final section. Original source recordings remain unchanged.

## Finding

The immediate rejection is a **400 ms outgoing-tail distance limit**, exceeded
by **41.542 ms**. The independent model and measured quiet audio otherwise supply
a promising candidate; this is not rejection for failing to contain one full
second of existing silence. Actual safe-cut acceptance still requires audio review
and an evaluated policy decision, rather than treating this diagnostic as approval.

Boundary in `script-timeline.wav`:

- Scene 5 ends “…how we treat another person.”
- Scene 6 starts “One of his parables makes that love concrete.”
- Raw recognition places the end of `person.` at 70.980s and start of `One` at
  71.500s: a nominal 0.520s gap.
- Both independent context crops (100ms / 180ms padding) place `PERSON` end at
  **70.805s** and `ONE` start at **71.460s**. Endpoint spread is zero within
  floating-point precision. Character/word confidence passes: minimum character
  probability 0.940797 (limit 0.5), minimum word mean 0.980083 (limit 0.85).

The application's native PCM scan finds 859 runs, of which only two meet the
40 ms minimum duration. Both are complete rather than truncated search-edge runs.

| Quiet interval, segment-local | Duration | Rejection |
|---|---:|---|
| 70.913833–70.957292s | 43.458ms | Ends 502.708ms before independent `ONE` onset; allowed distance is 100ms. |
| 71.246542–71.415833s | 169.292ms | Starts 441.542ms after independent `PERSON` end; allowed distance is 400ms. |

For the longer candidate, the incoming distance is only 44.167ms (passes the
100ms limit), raw endpoint shifts are +266.542 / −84.167ms (both pass 750ms),
and the guarded insertion window is **71.266542–71.395833s** (129.292ms wide,
so native insertion frames exist). Segment ownership, minimum duration and
completeness pass. The sole failing candidate filter is the outgoing-tail cap.

The code compares the **start of the quiet run**, not just an insertion midpoint,
against the model's estimated outgoing word end:

`quietStart - outgoingModelEnd > maximumOutgoingTailSeconds`

Source: [limits and candidate filtering](../../../../../src/timeline/scene-acoustic-boundaries.ts).
The generic “No complete native quiet interval…” message collapses these
individual filter reasons; it does not expose the 41.542ms excess to the operator.

## What the waveform establishes

The nominal raw gap is not wholly quiet. At 24kHz mono PCM16, **2,812 of 12,480
frames (22.532%)** exceed the detector's normalized absolute amplitude limit
0.001 (−60dBFS). Peak amplitude is 0.431061 and RMS is 0.051461. Thus timestamp
gap is not a measurement of 520ms continuous silence.

The later 169.292ms quiet interval is confirmed in the actual PCM. The sound
elsewhere in the gap has **not been classified by listening** as speech tail,
breath, noise or model misalignment. Independent model endpoints are estimates,
not ground truth. Confidence/crop agreement and a native quiet slot do not by
themselves prove that relaxing the outgoing-tail policy is safe.

[Four-second original-sample review clip](boundary-review.wav) spans
69.500–73.500s of this source; this is an excerpt, not synthesized or altered
speech. Clip time 1.480–2.000s is the nominal raw gap; the longer quiet run is
at clip time 1.746542–1.915833s. [Detailed measurements](summary.json).

## Scope and appropriate follow-up

This identifies a conservative distance-limit edge case, independently of the
repaired pronunciation bindings. The gap is not rejected for being shorter than
the one-second target. A verified 169.292ms usable silence would need about
830.708ms added to reach one second; current policy does not authorize that cut.

Next work should inspect/listen to the captured candidate and surrounding sound,
then evaluate whether the outgoing-tail limit or a more contextual ownership
policy needs a versioned adjustment. A blind global increase from 400ms to 450ms
would make this duration filter pass but is **not a verified safe fix** and was not
applied. Preserve negative examples involving quiet phonemes, continuous speech,
ambiguous intervals and overlapping words.

The existing sibling `improve-acoustic-boundary-recovery` tasks 1.3/3.3 own empirical
contextual acceptance and per-side diagnostics. Its design requires separate
labeled evidence for changes to existing quiet/crop/displacement limits. This
investigation does not approve or implement that change, reopen the completed
numeric/loading repair, or certify full project readiness.

## Executed proof and reproduction

1. `node /tmp/scene5-investigation/run.mjs` passed, exit 0. The saved reusable
   equivalent is [capture.mjs](capture.mjs). It copied current source and the real
   project under `/tmp`, added only an observation at the resolver entry in the
   **source copy**, and ran normal default timeline generation. The same scene-5
   unsafe-scene-boundary was reproduced. The pinned independent acoustic model
   ran; TTS and source recognition were not requested. Both disposable source and
   project trees were cleaned in finally. Live project paths were only read.
   [Actual generation result](generation-result.json), [complete resolver inputs](resolver-input.json).
2. `python3 -B openspec/changes/narration-timeline-fix-and-loading-performance/evidence/scene-5-investigation/analyze.py`
   passed. Evaluates every candidate filter against captured real data and current
   source constants; asserts the unique rejection reason for each >=40ms run,
   verifies source WAV SHA-256 against captured current input, measures PCM, and
   extracts an exact-sample review clip. [Summary](summary.json).
3. `NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/scene-5-investigation/replay.mts`
   passed. The **unmodified public resolver** validates the captured source-bound
   evidence, confirms confidence thresholds, and reproduces the exact blocked
   result with no media/model/publication or policy mutation.
   [Replay result](replay-result.json).
4. `git diff --check` passed; no production or test source changed. No build or
   broad regression rerun is needed for these diagnostic-only artifacts.

To capture a fresh diagnostic from the repository root:

```bash
node openspec/changes/narration-timeline-fix-and-loading-performance/evidence/scene-5-investigation/capture.mjs /tmp/scene5-reprobe
```

Uses the existing local model/runtime and the same Story of Jesus source path;
no setup/download is performed. The JSON observation preserves all original
resolver arguments and thresholds. The replay script uses the saved capture,
while PCM analysis additionally requires the unchanged source WAV; its hash must
match. Temporary run paths are supplementary, not required evidence dependencies.


## User-authorized 500ms change — verified

The user explicitly requested increasing `maximumOutgoingTailSeconds` to 0.5
and testing whether the blocker resolves. Changed only that application constant
in `src/timeline/scene-acoustic-boundaries.ts:28`; default `scenePauseSeconds: 1`
and every other acoustic threshold remain unchanged. Limits participate in the
acoustic evidence binding, so older-policy evidence cannot authorize new cuts.
The earlier 400ms capture/summary/replay result above is historical; replaying
its saved evidence against the new policy should fail current binding validation.
Use the new verifier below for the current application. The old `analyze.py` /
`replay.mts` commands were executed at the recorded 400ms source revision, not as
proof of the new 500ms policy.

Behavior regression in `tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts`
exercises the public planner with 450ms, exactly 500ms and 501ms outgoing tails.
RED with 400ms: the two expected acceptance cases failed, 27 other cases passed.
GREEN with 500ms: 450/500ms accepted, 501ms rejected; accepted cases preserve the
one-second target using measured native silence plus exact inserted sample count.

Executed checks:

- `npm test -- tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/pacing-silence.test.ts tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/pacing-policy.test.ts tests/29_add-natural-scene-pauses/pacing-plan.test.ts --maxWorkers=2`
  passed 8 files / 116 tests.
- `npm test -- tests/29_add-natural-scene-pauses/acoustic-startup.test.ts tests/29_add-natural-scene-pauses/acoustic-process.test.ts tests/29_add-natural-scene-pauses/pacing-startup-route.test.ts tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/32_resolve-numeric-acoustic-references/authority-binding.test.ts --maxWorkers=2`
  outside sandbox passed 6 files / 21 tests. Initial sandbox run had a child
  stdout-limit test time out with empty output; the unrestricted rerun passed
  without code/assertion changes. That environment/timing difference does not
  establish an application threshold defect or its precise infrastructure cause.
- `npm run build` passed (TypeScript noEmit).
- `NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/scene-5-investigation/verify-500ms.mts openspec/changes/narration-timeline-fix-and-loading-performance/evidence/scene-5-investigation/after-500ms.json`
  passed exit 0. This uses default production services and actual independent
  model verification on a disposable copy, without diagnostic source injection.
- `git diff --check` passed. No broad suite/full render claim for this follow-up;
  the earlier whole-change final gate precedes this explicit threshold change.

[Current real-project result](after-500ms.json): generation **generated**, no
issues, readiness **ready**, coverage validation **valid**. All 13 scenes, six
source segments and 99 caption cues are synchronized. Spoken duration is
311.978666667s; inserted silence totals 8.964541667s; timeline duration is
320.943208333s. This is timeline readiness, not rendered/package acceptance or
human listening acceptance.

Scene 5 → 6 now uses the expected native quiet interval
71.246541667–71.415833333s. Existing silence 0.169291667s plus inserted silence
0.830708333s gives exactly **1.000000000s** at native sample precision. The
production speech endpoints are 117.713125s and 118.713125s. The prior scene-5
blocker is resolved and no subsequent boundary blocker prevented publication.

The verifier hash-compared 49 original source/editorial/audio/raw/caption/choice
files in the disposable copy and all 70 files in the live project. All match.
Only derived timeline/media/caption successor files and normal metadata on the
copy were generated. The copy was cleaned in finally. No TTS/Whisper or live
project generation occurred. The application constant is changed in the working
tree; a running non-watching backend needs restarting before explicit live timeline
regeneration can use it.
