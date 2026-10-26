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
