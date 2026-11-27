# Evaluated contextual boundary policy v1

## Decision

Task 1.3, 2026-11-08. **No new automatic contextual family qualifies.** Preserve
the current strict PCM and complete-word-confidence refinement paths. The
contextual path must return a typed unresolved/review outcome until a versioned
replacement policy qualifies a particular family. This is the proposal's explicit
review-only fallback, not permission to ignore weak character scores.

The executable data is [contextual-policy.json](contextual-policy.json), policy
`contextual-boundary-v1`. It is an evaluation artifact, not an installed runtime
flag or a reinterpretation of current acoustic schema 2/algorithm 3 evidence.
Section 2 owns the actual versioned public contracts. No automatic family may be
enabled merely by adding a string to this artifact or by averaging model scores.

## Concrete acceptance and rejection table

| Family / observed condition | v1 disposition | Required evidence and counterexample |
|---|---|---|
| Original aligned full gap passes existing word guards and all-channel PCM | Existing strict path unchanged | Existing public planner tests; no new inference or review needed. |
| Independent crops and complete-word confidence pass current refinement | Existing refinement unchanged | Existing unique native quiet, order, displacement and source-coverage checks remain mandatory; the safe constructed join shows high actual scores, not a new acceptance rule. |
| Accented Latin reference, composed/decomposed | Encode under existing shared `english-acoustic-nfkd-v1`; weak cut remains blocked/review-only | Both request and expected reference preserve SCHRODINGER, original IDs and caption spelling. No actual accented-name waveform in this portable corpus qualifies endpoint safety. |
| Low interior character, strong word mean and agreeing endpoints | Automatic contextual acceptance disabled; expose review only if independent hard guards pass | Synthetic outgoing/incoming characterization isolates this family. Current worker omits independently timed flanking-anchor/character evidence; a word mean or first/last score is insufficient. |
| Native support overruns source by ≤25 ms + 1e-7 s | Retain source intersection; not independent cut authority | Exact 13 ms and threshold tests pass. Empty/nonfinite/larger support still blocks. Preserve original/adjusted support in the new contract. |
| High nearby scores at continuous sentence interior | Block semantic cut | Actual SOUND / LIKE crops have zero endpoint spread and minima above 0.5, but the point is inside a sentence. A score-only rule would be wrong. |
| Quiet portion within measured speech | Block detected-speech/ownership failure | An actual-waveform perturbation produces an 80 ms detector-quiet interval within SWITCHES with incoming minimum scores 0.734/0.972 and zero crop spread. Quiet + high word confidence is not a safe interval owner. This is explicitly synthetic attenuation, not a naturally recorded phoneme claim. |
| Noise splits a measured gap | Enumerate and apply full ownership; block if multiple remain eligible | The noisy-pause probe retains high word scores. Never rank raw runs by duration/proximity or treat noise removal as authorized. |
| 39/40/41 ms quiet near threshold | 39 ms fails minimum duration; 40/41 ms satisfy duration only | Constructed actual-audio perturbations pass the detector threshold assertion but incoming THAT minimum collapses near zero. Neither an exact-duration pass nor a longest run authorizes a cut. |
| Explicit operator listening | Distinct reviewed evidence only after server revalidation | May resolve lexical uncertainty; cannot waive weak endpoints, crop disagreement, detected speech, ambiguity, unsupported reference, missing model/tool, stale binding or coverage. Runtime/storage/UI remain later tasks. |

No new numeric acceptance limit is inferred from one speaker or a synthetic
perturbation. The retained concrete limits are: amplitude 0.001, complete quiet
40 ms, strict character minimum 0.5 / mean 0.85, crop edge spread 40 ms, endpoint
movement 750 ms, outgoing tail 500 ms, incoming distance 100 ms, model-window and
ownership guard 25 ms. Two crops retain 100/180 ms padding. Source intersection
uses 1e-7 s numeric tolerance. Existing code remains the authority for rounding
and independent native/source-order checks.

The reference policy remains NFKD → remove combining marks → uppercase, using
the existing complete numeric resolution and its bound original groups. No new
transliteration, phonetic guess, alternative reading or dropped lexical unit is
approved by this evaluation. Model/vocabulary/runtime hashes remain pinned.

## Executed actual-audio evaluation

Reproduce from the repository root (explicitly installed model required):

```bash
runtime/narration/.venv/bin/python tests/35_improve-acoustic-boundary-recovery/evaluate_audio.py --output openspec/changes/improve-acoustic-boundary-recovery/evidence/audio-evaluation.json
```

Result: **8 cases / 16 actual pinned-worker crop measurements**, source WAV and
copied-source hashes unchanged. [Full measurements](audio-evaluation.json) retain
per-character probabilities, word endpoints, source/derived-audio hashes, native
quiet runs, label provenance, model/runtime identities and limitations.

The script validates all four model hashes before inference. Actual runtime:
Python 3.12.13, NumPy 2.2.6, ONNX Runtime 1.27.0; FFmpeg 4.4.2. There is no model
download, TTS, Whisper, project mutation or successor publication. Temporary
copies and perturbations are removed by the disposable-directory context.

Labels are deliberately separated:

- **Safe by exact sample construction:** two complete archived WAV payloads are
  concatenated with one second of new digital silence, with both payloads exactly
  reconstructed. The known safe midpoint is 54.089333333333336 s in that derived
  audio. Both crops report strong MEASUREMENTS / THE support. This proves a safe
  control and retention, not weak-interior contextual generalization.
- **Unsafe by semantic/original ownership:** continuous SOUND / LIKE is inside
  one sentence; the injected 80 ms quiet interval lies inside the captured
  SWITCHES range. Raw recognition is a locator, not independent phoneme truth.
- **Candidate/threshold probes:** one natural sentence gap, a noisy split and
  39/40/41 ms synthetic perturbations explore evidence sensitivity. The natural
  gap has no independent listening annotation and is not relabeled safe merely
  because scores pass.

The corpus contains one historical synthesized English voice and no independent
phoneme listening labels or actual accented-name endpoints. Consequently the
no-truncated-speech gate is **not established for a new contextual family**.
The correct evaluated result is an empty qualified-family list. Later acoustic
implementation must honor that result and provide honest review recovery; any
future automatic enablement needs new labeled evidence and a policy revision.

## Remaining ownership

Tasks 2.1–2.3 define original/intersected and endpoint/anchor/review authority.
Task 3.3 consumes this fail-closed policy rather than globally lowering scores.
Tasks 4.1–4.4 and Section 5 provide eligible review recovery. Tasks 6.2–6.4 own
real end-to-end, listening and final safety acceptance. ICL-1/PIL-45 and all
runtime obligations remain unresolved; this investigation closes no runtime path.
