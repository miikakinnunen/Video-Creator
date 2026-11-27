# Task 3.5 — Original transition feasibility report

## Result and decision gate

**2026-11-08: INCONCLUSIVE.** The original “looks.” → “Schrödinger” recording,
approved ownership and current timing were recovered, and its current rejection
was reproduced through the real provider and public resolver. One native quiet
run passes the numeric checks **conditional on the existing whole-word model
alignment**. Safe difficult-case recovery is **not demonstrated**: qualified
independent endpoint/flanking-anchor proof and independent listening labels are
missing. This is not a finding that recovery is impossible.

Do not begin Section 4 from this report alone. Recommend **revising the endpoint/
anchor evidence approach before investing in review persistence/UI**, with an
explicit design/spec/task decision. Merely exposing the worker's internal character
frames or obtaining a listening confirmation would not establish the independent
proof required by the current contract. Alternatives are to obtain identified
independent annotations first, or narrow the promised recovery to supported strict
cases and diagnostics. No revised evidence contract is implemented here.

## Inputs, provenance and protection

Read-only source: `/mnt/e/Video_Projects/schr-dinger-s-cat-explained`, selected from
`VIDEO_CREATOR_WORKSPACE_ROOT` in local configuration. Project ID:
`f93a2f73-d236-464e-ab56-6450b4687a11`. This is the actual reported project, not the
portable double-slit control corpus. Its current source was generated/registered
in November; no claim is made that every byte matches an unrecorded October run.

Frozen **75 files**, including original `project.json`, `approvals/`, `sources/`
and `artifacts/`, into `/tmp/acoustic-task35-feasibility/workspace/` (about 39 MB).
Every copied file and every original file was rehashed against the capture after
measurement. All matched. No operator-project writes, approvals, regeneration,
source edits, production publication or package mutation occurred. The detailed
[path/byte/hash manifest and measurements](task-35-primary-measurements.json)
remain durable after disposable copies are removed.

Current production readers verified the script/storyboard approvals and complete
input set on the copy; `matchSceneSpeechBoundaries` located the original pair:

- Scene 1 → scene 2, within `script-hook` (one native source, not a section join).
- Outgoing `phrase-script-hook-5` / `word-script-hook-5-12`: **looks.**, raw
  16.82–17.24 s.
- Incoming `phrase-script-hook-6` / `word-script-hook-6-1`: observed **Schrodinger**,
  effective approved **Schrödinger**, raw 17.82–18.20 s. Original measured identities
  remain intact; reconciliation is schema **3 / algorithm 4**.
- Script approval `local-shell-9`, storyboard `local-shell-11`, both version 2;
  exact approval hashes/instants and both scene records are in the measurements.
- Source: `artifacts/narration/audio/script-hook.6031fb6d5058cdfbc17151a34bc93c982dbeab7a818c4c4c17d55db1a5ec39fc.wav`,
  actual hash `sha256:6031fb6d5058cdfbc17151a34bc93c982dbeab7a818c4c4c17d55db1a5ec39fc`.
  PCM16, 24,000 Hz, mono, **881,664 frames / 36.736 s**.
- Original timing identity:
  `sha256:2f43bc80ea6bff2d3aed7ba4e65b36d8bee853d117d9d61d704f4072c82082bd`.
  Full input/reference/acoustic binding hashes are retained in the JSON report.

## Public-path reproduction and actual crop measurements

The unchanged production input reader, original-evidence/reconciliation validation,
semantic matcher, context builder and `createSceneSpeechEdgeProvider.verify` ran
against the copy. The provider performed **one** actual pinned Python/ONNX worker
invocation for **one transition / two crops**, through the normal Node executor.
All original input identities remained in the request; no score, reference or
approval was fabricated. Model/runtime identities are captured in both reports;
Python 3.12.13 / NumPy 2.2.6 / ONNX Runtime 1.27.0 matched the installed pinned runtime.
No model download, TTS or Whisper was invoked. Worker temporary directories were
empty afterward.

| Crop padding | LOOKS support (s) | LOOKS min / mean | SCHRODINGER support (s) | SCHRODINGER min / mean |
|---|---|---|---|---|
| 100 ms | 16.760–17.065 | .999458 / .999734 | 17.680–18.185 | .107760 / .783724 |
| 180 ms | 16.760–17.065 | .999231 / .999582 | 17.680–18.185 | .105127 / .763899 |

Both outgoing-end and incoming-start crop spreads are **0 ms**. Original inferred
supports equal their native intersections here. The incoming interior R/O
probabilities are approximately .294/.108 and .264/.105; both the .5 character
minimum and .85 mean fail. Outgoing confidence passes. Reference encoding is
`SCHRODINGER`, while approved/caption spelling remains accented.

The public `resolveSceneAcousticBoundary` returns **blocked** with precisely:

1. `lexical-uncertainty`, incoming scene 2 / hook / original word ID;
2. `weak-endpoint-support`, same incoming owner, because independently qualified
   endpoint and anchor proof is absent.

The historical combined crop-disagreement message is **not reproduced**: these
current crops agree. The nominal raw guarded gap 17.25–17.81 s is not fully quiet:
peak .290009, **3,404 samples** exceed amplitude .001. Thus the strict full-gap
route is not established either. The resolver was also replayed with the actual
native quiet runs (not just an empty list); rejection and diagnostic identities
remain the same. [Replay evidence](task-35-resolver-replay.json).

## Native quiet runs and conditional guards

Inspected every channel at native rate, without resampling, in the current bounded
scan 16.82–18.20 s. Complete quiet means every sample <=.001 and duration >=40 ms.
Two complete runs were found:

| Native half-open frames | Source seconds | Duration | Conditional assessment |
|---|---|---|---|
| 406293–407879 | 16.928875–16.994958 | 66.083 ms | Reject: inside outgoing model support, incoming distance/displacement and insertion guards fail. |
| 412120–423863 | 17.171667–17.660958 | 489.292 ms | Numeric/model-relative guards pass, independent endpoint/anchor proof missing; **not an eligible review candidate**. |

For the latter interval: raw endpoint movements are −68.333 ms outgoing and
−159.042 ms incoming; outgoing model tail distance is 106.667 ms; interval end is
19.042 ms before incoming model onset. The guarded insertion window yields
conditional frame **417991** (17.416292 s). This is an analysis coordinate, never
an authorized cut/candidate ID. The public `validateDerivedSpeechOrder` passes
for these conditional endpoints and insertion while retaining all original groups.
No claim is made about the whole project's other transitions.

The 40 ms duration/crop limits, 750 ms movement, 500 ms outgoing tail, 100 ms
incoming distance, 25 ms source/ownership guards and amplitude .001 are unchanged.
Numeric checks based on the same uncertain joint alignment cannot replace missing
independent speech proof. No sample-preserving cut/pause demonstration was created:
its prerequisites did not pass, so reconstructed production-PCM hashes are **not
available**, rather than a fabricated successful preservation result.

## Available versus missing independent evidence

Source inspection of `scripts/acoustic_boundary_worker.py:ctc_path` and `verify`
shows complete CTC character-frame positions and probabilities for the entire
forced crop reference internally. `edge()` emits only the two edge words' outer
support plus probabilities and original/intersected audit intervals. It does
**not** emit independently qualified onset/tail observations or timed flanking
anchors. Both crop references include A / PERSON / EVER / LOOKS / SCHRODINGER /
INVENTED / THIS / STORY, but their presence in a transcript is not anchor proof.

Internal character frames come from the same joint forced-alignment path. Exposing
those frames would require a reviewed evidence/qualification design; renaming
first/last character scores as endpoint probabilities is expressly insufficient.
No endpoint/anchor fields were synthesized, model weights changed, thresholds
tuned or alternative provider introduced. Zero automatic families remain qualified.

## Controls and labels

Executed exactly **two controls / four pinned-worker crops**, derived from the
existing archived-audio evaluator. [Full control measurements](task-35-control-measurements.json)
include waveform/source hashes, four pinned model-file hashes, runtime/FFmpeg
identity, native runs, score vectors and explicit label provenance.

- **Safe control:** two complete copies of the archived full WAV payload with one
  second of added digital silence. Exact reconstruction assertions retain both
  payloads in order; safe midpoint 54.089333 s lies in the added zeros. Actual
  MEASUREMENTS / THE word minima exceed .993 in both crops and timings agree.
  Its safe label comes from sample construction, not human listening or a weak-name
  generalization. No new contextual acceptance is reported.
- **Unsafe control:** synthetically attenuated native 3.88–3.96 s inside captured
  SWITCHES, within the continuous sentence. Quiet detector sees the entire 80 ms
  run; incoming word minima are .734/.972. This remains an unsafe **speech-interior/
  semantic-ownership label**, not an eligible completed-thought cut. Model incoming
  support starts at 3.94 s in both crops and overlaps the quiet run. The control
  demonstrates why silence plus score/crop agreement cannot independently prove
  safety. It is not claimed to be a natural quiet phoneme or a full review-runtime
  rejection test; that runtime is unimplemented.

**Listening provenance:** no human/operator listening or independent phoneme labels
were obtained in this investigation. The agent did not listen to or approve speech.
The [untouched original excerpt](task-35-original-transition.wav) contains native
frames **379680–466560**, source clock **15.82–19.44 s**, with exact PCM equality
verified. It is a listening aid, **not** a cut demonstration or accepted annotation.
Required missing labels include the outgoing tail, incoming onset and flanking
anchor intervals with provenance/uncertainty. Listening approval alone cannot
waive the independent-evidence contract.

## Executed commands and corrections

From repository root, after freezing original inputs into the disposable root:

```text
node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-35-feasibility-probe.mts /tmp/acoustic-task35-feasibility
PASS: current readers ready; original semantic boundary; one worker / two crops; public rejection reproduced; worker cleanup empty.

runtime/narration/.venv/bin/python -B openspec/changes/improve-acoustic-boundary-recovery/evidence/task-35-control-probe.py --output /tmp/acoustic-task35-controls.json
PASS: 2 controls / 4 crops; original/copy hashes unchanged; zero qualified automatic families.

python3 /tmp/task35-write-analysis.py
PASS: native quiet/conditional guards, exact excerpt PCM, all 75 source/copy hashes unchanged; durable reports written.
(The executed script is preserved byte-for-byte as evidence/task-35-native-analysis.py.)

node --import tsx openspec/changes/improve-acoustic-boundary-recovery/evidence/task-35-resolver-replay.mts
PASS: actual native runs still block lexical/endpoint uncertainty; conditional derived order passes; zero score edits/inference calls.
```

For a future rerun, `python3 evidence/task-35-freeze-inputs.py <original-project>`
(using its complete change-local path from the repository root) prepares a new
empty disposable root. The helper preserves the executed freeze procedure,
including the separate approvals directory; it was reviewed/compiled, not used
for a redundant second source capture. Then execute the commands above, using
`python3 openspec/changes/improve-acoustic-boundary-recovery/evidence/task-35-native-analysis.py`
in place of the temporary analysis script. Reruns require current source availability
and explicit installed runtime; the durable results do not depend on `/tmp` logs.

The initial copied workspace omitted `approvals/`; readers correctly returned
not-found approvals/stale editorial prerequisites. Copying the **original bytes**
of that directory resolved this harness omission without editing any approval.
The first order-replay invocation omitted required `quietEvidence`; supplying the
conditional insertion metadata fixed the probe's TypeError. No application code,
assertion, safety check or timeout was relaxed.

Resume checks passed: **7 files / 130 tests**, **11 files / 125 tests**, Python
**6 + 4 tests**; exact commands are in [Phase 2 task evidence](phase-2.md#task-35-completion).
No production source/test changed in this task. `npm run build` remains the carried
phase-gate build command; no new build or Phase 2/full-change gate is claimed.

## Cleanup, ownership and pending decision

The owned `/tmp/acoustic-task35-feasibility` workspace, worker directories and
intermediate copies were removed after reports and excerpt were frozen. No app
server was started. Durable manual probes, measurements and excerpt are local to
this change's evidence directory; supplemental logs contain no required proof.

Task 3.5 completes the bounded investigation only: **11/23 overall, Phase 2 5/9**.
ICL-1/PIL-45 retain unproven difficult-case recovery and the evidence decision;
ICL-2/PIL-46 keep Section 4 gated pending the user's explicit disposition. Other
obligations retain their exact later owners; no Closed/Deferred transition,
new external dependency, acceptance policy or public runtime surface.

**User disposition: pending.** Do not interpret another apply invocation as approval
to implement 4.1. First choose revise evidence design, obtain the identified inputs,
or narrow scope; a proceed choice must explicitly address the missing hard proof.
