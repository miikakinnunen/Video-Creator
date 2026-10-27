# Portable recognition regression

`story-of-jesus-timeline.json` preserves the original diagnostic alignment of
the timeline section, including all text, timestamps and confidences. The
approved section comes from the project's active editorial bundle. The adapter
IDs are reproduced in `../fixtures.ts` using the shipped deterministic naming
rule. No audio, absolute machine paths or model files are required by tests.

The capture records the original WAV's SHA-256 and independently measured
duration. The worker-output hash refers to the original diagnostic file bytes,
before embedding as JSON. Its model revision was not recorded; the fixture
explicitly marks that limitation. This is a recognition regression, not proof
of spoken synchronization or whole-project acceptance. Synthetic acceptance
cases in `../fixtures.ts` carry separate synthetic provenance.

## Reacquisition on a configured workstation

1. Follow `docs/narration-runtime.md` to configure the existing Python runtime
   and local faster-whisper tiny.en model. No model download is implicit.
2. Copy `/mnt/e/Video_Projects/story-of-jesus` to a disposable directory under
   `/tmp`; leave the original project untouched. Preserve all six WAVs, the
   approved script and project identities. Do not regenerate speech or edit text.
3. Send a schema-1 `align` request to `scripts/alignment_worker.py` using the
   pinned runtime (`uv run --project runtime/narration python`). Set a unique
   `requestId`, an existing disposable `outputDirectory`, and payload fields
   `audioFile` (copied timeline WAV), `text` (approved timeline section),
   `language: "en"`, `modelPath` and `modelIdentity` from local setup. The worker
   writes `alignment.json` in the output directory. Normal timing generation
   may stop on the lexical conflict; this diagnostic captures raw recognition.
4. Capture portable fixture JSON from that worker output and the copied project:

   ```sh
   python3 tests/31_reconcile-anchored-caption-spans/fixtures/capture.py \
     --project /tmp/COPY/story-of-jesus \
     --alignment /tmp/OUTPUT/alignment.json \
     --output /tmp/story-of-jesus-timeline.json
   ```

5. Compare the audio hash and measured duration before comparing recognition.
   A new model/runtime run need not reproduce identical transcription or
   confidences. Preserve the original regression fixture; investigate a new
   capture separately rather than silently replacing historical evidence.

Run the portable regression without the workstation project or any model:

```sh
./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/portable-regression.test.ts --maxWorkers=2
```

## Six-WAV acceptance and missing articles

Run the copy-only production probe from the repository root:

```sh
node --import tsx scripts/verify-anchored-caption-project.ts \
  /mnt/e/Video_Projects/story-of-jesus /tmp/caption-acceptance.json
```

The probe creates a new `/tmp/anchored-real-project-*` directory, uses the existing
six WAVs and approved script, runs the installed local alignment model, attempts
source captions, pacing, package preparation and render preflight, and retains
all blockers in the report. It never calls TTS or changes the supplied source.
The report is an inventory, not a success gate; inspect every operation's status.
Models are never downloaded implicitly. Existing runtime setup is documented in
`docs/narration-runtime.md`.

To retry the same real recognition after a reconciliation policy change, supply
one of those retained copies as SOURCE_PROJECT and append `--reuse-current`:

```sh
node --import tsx scripts/verify-anchored-caption-project.ts \
  /tmp/anchored-real-project-COPY/story-of-jesus /tmp/caption-refresh.json --reuse-current
```

This makes another disposable copy and explicitly reuses its source-bound raw
alignment. The optional policy marker `following-measured-word-v1` permits one
missing `a`/`an` with no positive gap to share the following real word's whole
support. The captured `story-of-jesus-zero-support.json` therefore now resolves
“neighbor,” → “a neighbor,” at 13.98–14.26s. It contains original measurements,
not inferred article timestamps. Absence of the article in speech is accepted by
the operator; no listening approval blocks this correction.

Current real acceptance reaches successful source timing/exports for all six
sections. The independent acoustic reference encoder subsequently rejects measured
“12” in script-timeline/scene-1. That separate reference-normalization limitation
remains owned by `improve-acoustic-boundary-recovery` (PIL-45/49); no real-project
paced/render success is implied. Portable reports are retained under the change's
`evidence/` directory. Recognition captures alone do not prove spoken synchronization.

## Portable full pipeline and real rendered-caption proof

These tests need no workstation project, speech model or user media. They use
explicit synthetic speech measurements/PCM and real startup, publication, pacing,
producer/freezer, approval and renderer boundaries. Both token-count replacements
and missing-article bundles pass through the entire path. Existing FFmpeg/FFprobe,
repository HyperFrames and its browser installation are required for real rendering.

```sh
./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-package.test.ts --maxWorkers=1
VIDEO_CREATOR_CAPTION_RENDER_PROOF=1 ./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-render.test.ts --maxWorkers=1
```

The opt-in test compares decoded caption pixels from the rendered MP4 against the
same frozen browser composition at its canonical cue time. It verifies old approved
member bytes, stale requests and restart along the way. Temporary evidence contains
the MP4, decoded frame, browser frame, manifest and proof JSON. This proves output
wording/timing propagation on the synthetic clock, not real spoken synchronization.
