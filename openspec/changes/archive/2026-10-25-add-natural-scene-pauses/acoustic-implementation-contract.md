# Acoustic implementation contract — checkpoint

Status: approved on 2026-10-24 through the explicit interface question with
“Proceed with the implementation contract (Recommended)”.
Task 6.0a is exploratory; tasks 6.0b–d implement this approved contract.
Build `npm run build`; tests `tests/29_add-natural-scene-pauses/`.
No bounded batch. Default target remains 1.0s and visual lead-in remains 0.4s.

## Selected evidence provider and measured feasibility

Use `Xenova/wav2vec2-large-xlsr-53-english`, revision
`1069a135be5e7a72b173421acc29111b0763adf8`, quantized ONNX, CPU execution through
the existing narration Python/ONNX runtime. Its independent acoustic model
corroborates words against the approved text; it does not replace raw Whisper
recognition. Preserve numeric/compound lexical correspondence and measured unit
IDs when making the spoken-text reference. Unsupported vocabulary blocks;
dropping digits is forbidden.

| Frozen file | SHA-256 |
|---|---|
| `onnx/model_quantized.onnx` (317,490,718 bytes) | `86b7d6b8603fd4dec80d92edae4bc71ebab57ef4dd671883ffe20c13eb95444c` |
| `vocab.json` | `f7a204596a4f25139bf3e0e3f6d5d205f16cd58fb6aa29e29bb70240a60401e4` |
| `config.json` | `8ac7a635ac47c45a30fb8145f463f4f40db2706c544e385c54dd98e831b422ff` |
| `preprocessor_config.json` | `2c594304e9d9832162bedd5345051df29e8daf458a845cbed58c6ede23ceeae3` |

Model input is a disposable 16kHz mono view, normalized with the model's documented
mean/variance preprocessing. Source PCM remains native and unchanged. Native
sample positions, never resampled model positions, own actual cuts. The model
has 320-sample stride / 400-sample receptive field at 16kHz; its frame support
is approximate evidence, not an exact phoneme-onset timestamp.

Evidence: [independent model and controls](evidence/double-slit/ctc-evaluation/large-controls-report.json),
[proposed selector review](evidence/double-slit/ctc-evaluation/candidate-review.json).
All 14 boundaries have one candidate under the proposed rules; both context crops
agree on ownership and edge spread is at most 20ms. All 14 wrong-reference,
14 silent-input and 14 low-amplitude speech controls reject. The earlier quiet
candidate at scene 3→4 is rejected. Six source WAV hashes are unchanged.
These are feasibility results, not completed listening/caption/render acceptance.

The smaller base model was evaluated in quantized and float form. The larger
model is selected for stronger boundary-character evidence and disambiguation;
confidence values are model scores, not calibrated probabilities of safe cuts.
Do not weaken acceptance to rescue an uncertain result. Additional adversarial
phoneme/context tests and actual media acceptance remain 6.0b and 6.1.

Primary sources: [model/export](https://huggingface.co/Xenova/wav2vec2-large-xlsr-53-english),
[upstream model, Apache-2.0 and 16kHz input](https://huggingface.co/jonatasgrosman/wav2vec2-large-xlsr-53-english),
[CTC alignment process and deprecated TorchAudio APIs](https://docs.pytorch.org/audio/stable/tutorials/forced_alignment_tutorial.html).
The proposal uses ONNX inference and a project-owned CTC path; it does not add
the deprecated TorchAudio alignment API, PyTorch or Transformers.

## Selection and failure contract

1. Reuse strict algorithm-1 verification when the whole measured gap is quiet
   and its original word guards hold. That already safe case needs no new model
   and preserves existing injected caller/fixture behavior. New plans still use
   schema/algorithm 2; the evidence method identifies the strict path.
2. For a conflicting/touching gap, independently align the exact matched thought
   with up to four measured lexical units on each side, preserving complete
   approved numeric/compound groups. Evaluate two context crops with 100ms and
   180ms outer padding. Require complete CTC paths; each boundary word has mean
   character score >=0.85 and every character score >=0.5 in both crops. Each
   edge's spread is <=40ms. Missing words, empty units, unsupported text and
   incomplete context fail with explicit identities. Extending context to honor
   complete groups is allowed; crossing another selected boundary is not.
3. Inventory complete contiguous native runs where every channel has absolute
   amplitude <=0.001. Search only the matched pair's source neighborhood, with
   a hard 750ms displacement bound at each original measured endpoint, media
   limits and word-order bounds. A search-window edge inside quiet is not a
   measured quiet edge; do not treat it as speech onset.
4. A refined run `[a,b]` needs >=40ms quiet; its start follows both outgoing CTC
   endpoints by 0–400ms, and its end lies between 100ms before and 25ms after
   each incoming CTC onset. These bounded differences accommodate acoustic tails
   and the model frame support; they do not grant a cut inside recognized speech.
5. The insertion point must exist in the common guarded intersection for both
   crops: `[a+20ms,b-20ms]` intersected with
   `[outgoingCtcEnd+25ms,incomingCtcStart-25ms]` for each crop. Choose the midpoint
   of the feasible native integer-frame interval, with a documented deterministic
   file-edge tie. This retains the 20ms quiet run and 10ms native guards. It also
   avoids forcing the raw-gap midpoint when a guarded point exists elsewhere.
6. Exactly one complete run may satisfy every condition. Never select by longest
   or nearest alone. Zero candidates, multiple candidates, uncertain characters,
   unstable crops, guard/displacement violations, hash/format disagreement or
   non-positive/overlapping derived words return `unsafe-scene-boundary` with
   scene/section/word context. Keep strict rejection; no model or manual fallback
   is selected silently.

These are conservative engineering acceptance limits proposed from measured
feasibility. They are not a universal mathematical proof about phonemes. Tests
must include quiet closures, low-volume speech, wrong lexical evidence, repeated
context, nearby plausible gaps, crop instability and incompatible captions.
Task 6.1 still requires actual listening/visual evidence before overall closure.

## Public boundaries and protocol

Add a cohesive pure `resolveSceneAcousticBoundary` beside the silence planner.
It receives the semantic boundary, immutable source bindings, raw edge words,
validated independent evidence, detector limits and native PCM observations.
It returns `verified | blocked`; it owns no file, process or publication state.
The planner orchestrates this boundary and preserves `planned | blocked`.

Inject `SceneSpeechEdgeProvider` into production orchestration. Its operation
returns `verified | blocked` for ordered matched boundaries with complete bound
crop/character evidence. Default runtime registers the real process adapter;
unit/domain callers inject evidence without loading a model. Resolve the model
lazily only when strict original-gap verification needs refinement.

Proposed separate Python worker `scripts/acoustic_boundary_worker.py` uses a
version-1 JSON protocol with `operation: "verify-scene-edges"`, request ID,
contained output directory and ordered contexts. Contexts include verified source
paths/hashes, native frame bounds, approved lexical groups and source word IDs.
Output `completed | failed` is parsed into provider `verified | blocked` after
identity, ordering, finite ranges and exact model metadata are revalidated.
Reuse the existing subprocess executor/cleanup discipline; add the operation to
its typed union only with protocol tests. Timeouts/cancellation/invalid responses
never authorize an unverified cut. Use CPU threads=2 and a bounded context/batch
timeout; enforce cancellation and output size before activation.

## Persistence, caption timing and compatibility

New `ScenePacingPlan.schemaVersion: 2`, `policy.algorithmVersion: 2` retain the
existing sample ranges, silence, scene visibility, editorial intervals and media
identities. Keep schema/algorithm 1 readable as history; runtime algorithm mismatch
requires explicit regeneration and never rewrites an approved package.

Add `acousticEvidence` with `schemaVersion: 1`, algorithm 2, detector/limit identity,
provider model/revision/file hashes and content-bound evidence ID. Bind the
runtime tuple `python: 3.12.13`, `numpy: 2.2.6`, `onnxruntime: 1.27.0` as part of
both evidence and its cache identity; different runtime pins invalidate reuse.
Bind the ordered
source audio hashes/formats, complete raw timing/reconciliation identity, approved
script/storyboard identities and semantic boundaries. Ordered decisions use
`method: "aligned-quiet" | "ctc-refined"`, original measured endpoints/IDs,
native selected quiet bounds and insertion frame. Refined decisions also retain
both crop bindings, character scores/support, edge spread and derived endpoint
changes. No fabricated ASR confidence or overwritten recognition is permitted.

Derived caption timing is a separate view: outgoing edge word ends at verified
quiet start; incoming edge word starts at verified quiet end. Only affected edge
endpoints change. Preserve raw word IDs/text/order/confidence, phrase provenance,
source exports and reconciliation. Bind every changed endpoint to its original
range and evidence ID. Check positive duration, word order, media bounds and
<=750ms source-clock displacement before mapping to production. Existing <=300ms
caption display slack is then checked against that derived timing, separately;
20cps/readability/serialization/scene clearing are unchanged. If those constraints
cannot all hold, return `pacing-caption-formatting-failed` and activate nothing.

For pause-only retuning, reuse validated immutable evidence. Its cache identity
excludes pause duration/visual lead-in but includes all acoustic/semantic inputs
and algorithm/limits. The existing publisher owns staged evidence persistence,
upstream rechecks and coordinated plan/media/caption activation; reuse must verify
the cache contents, not trust a recorded success flag. No writes occur on reads.
Old approved packages/render retries retain frozen bytes and timing.

## Dependency/configuration and integration ownership

- Existing Python 3.12 runtime, NumPy, ONNX runtime and FFmpeg: no new Python
  framework. Pin ONNX runtime explicitly when adopting this provider (evaluation
  used 1.27.0). Reuse current runtime executable/cache-root configuration.
- New local model: one pinned 317.5MB download, plus vocabulary/configuration,
  CPU inference only. Add an explicit setup command/helper that downloads to a
  temporary sibling, checks all hashes and installs atomically under the existing
  narration cache root. Runtime inference performs no download. Model cache key
  includes exact revision. No credential, service, GPU, new port or env var.
- Missing/invalid Python, ONNX runtime, model files or FFmpeg:
  `pacing-tool-unavailable` with the exact setup/install command and regeneration
  step. Wrong source hash/format: `pacing-media-invalid`. Cache/staging/permission
  failure: `pacing-storage-failed`. Unsafe model/PCM evidence:
  `unsafe-scene-boundary`. Retain existing publication/caption issue codes.
- Production setup/helper, first-use failure smokes and cache/publication/restart
  ownership: 6.0d; discoverable operator documentation: 6.2; final audit: 6.3.
  Those paths are planned, not claimed verified by this evaluation.
- ICL-1/PIL-39: 6.0a/b/d safe evidence and tools; ICL-2/PIL-40: 6.0c/d derived
  captions and atomic activation; ICL-3/PIL-41: 6.0d startup/route/recovery;
  ICL-4/PIL-42: 6.0d frozen package consumption and 6.1 actual previews. All
  remain In progress until actual acceptance/setup/final gates pass.

## Implementation order and required public proof

6.0b starts one behavior cycle at the exported planner: partial noisy gaps,
touching ranges, scene-3→4 earlier candidate, low-volume phonemes, missing/stale
evidence, ambiguity, crop instability and unsafe displacement. Preserve existing
strict-gap behavior, same-WAV/cross-file sample coverage and no intra-scene cuts.
It produces boundary implementation; 6.0d owns real startup registration.

6.0c starts its own public caption cycle: affected derived endpoints, exact-once
word provenance, source/derived clocks, no artificial-silence cue, equality of
JSON/SRT/VTT, retained display limits and impossible allocation recovery.

6.0d starts public runtime RED: missing provider/model and actual default route
generation, restart/freshness/cache tampering, registration/rollback/source races,
source preservation and pause-only reuse with throwing TTS/alignment providers.
Audit producer/import/quality/scene-image readers for schema-2 evidence. Frozen
manifest version remains `video-render-package.v1`; placement validation stays
independent of producer declarations. After that, run unchanged 6.1–6.3.
