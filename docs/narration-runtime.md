# Local narration runtime

The production narration runtime uses a project-local uv environment and a
machine-local model cache. Model paths and Python environment paths must never
be written into project artifacts.

## Supported baseline

- Linux x86_64 with CPU inference
- CPython 3.12.13, provisioned by uv
- `kokoro-onnx` 0.5.0 with Kokoro v1.0 int8 and voice `af_heart`
- `faster-whisper` 1.2.1 with `Systran/faster-whisper-tiny.en` at revision
  `0d3d19a32d3338f10357c0889762bd8d64bbdeba`
- FFprobe 4.4.2 or a compatible newer release on `PATH`

The English G2P packages are pinned in `runtime/narration/uv.lock`. Other
languages are optional and unsupported until their language tooling and a
representative smoke test are added.

## Clean-machine setup

Install uv and FFmpeg/FFprobe, then create the pinned environment:

```bash
uv sync --project runtime/narration
```

Use `${XDG_CACHE_HOME:-$HOME/.cache}/video-creator/narration` as the cache root
and download the release assets into the exact verified layout:

```bash
cache_root="${XDG_CACHE_HOME:-$HOME/.cache}/video-creator/narration"
mkdir -p "$cache_root/kokoro-v1.0"
wget -O "$cache_root/kokoro-v1.0/kokoro-v1.0.int8.onnx" https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
wget -O "$cache_root/kokoro-v1.0/voices-v1.0.bin" https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

Download the alignment model into
`alignment/faster-whisper-tiny.en-0d3d19a/`:

```bash
mkdir -p "$cache_root/alignment"
uv run --project runtime/narration hf download Systran/faster-whisper-tiny.en --revision 0d3d19a32d3338f10357c0889762bd8d64bbdeba --local-dir "$cache_root/alignment/faster-whisper-tiny.en-0d3d19a"
```

The exact expected checksums and portable cache layout are recorded in
`runtime/narration/runtime-manifest.json`.

## Offline verification

After the packages and models have been downloaded once, disconnect from the
network and run:

```bash
npm run verify:narration-runtime
```

The command performs no downloads. It reports `usable` only when Python,
packages, model checksums, voice data, alignment files, language tooling, and
FFprobe are present. Every failure includes a stable issue code, remediation,
and this document's path.

## Recovery

If verification reports a checksum issue, remove only the named cached asset
and download it again. If packages drift, rerun `uv sync --project
runtime/narration`. If the cache is removed, repeat the model download steps;
project artifacts do not contain or depend on absolute cache paths.

## Provider identities

- `kokoro-local` is the selectable production provider. It writes playable,
  FFprobe-verified WAV files and is the only built-in provider that can satisfy
  production narration readiness.
- `mock-tts` is a selectable development provider. It writes deterministic
  metadata, not audio, so timing, timeline generation, and rendering remain
  blocked.
- `local-tts` is a read-only legacy identity retained so existing project state
  can be diagnosed. It cannot be selected and never counts as playable audio.

The default runtime uses `kokoro-local` and the canonical cache layout above.
Machine-specific paths stay outside project artifacts. `XDG_CACHE_HOME`
relocates the whole verified cache, and `NARRATION_PYTHON` may point to an
equivalent pinned environment. Model, voice, speed, language, alignment,
confidence, and timeout values are deliberately fixed because
`npm run verify:narration-runtime` verifies that exact production baseline.

## Operator workflow and artifacts

After the current script and schema-2 storyboard are approved, use the
Narration/Subtitles tab in this order:

1. **Generate narration** to create or replace all segment WAVs, or regenerate
   one segment when only that section changed.
2. **Generate subtitle timing** to align the approved text to verified audio
   and create phrase/word timing plus formatted cues.
3. **Export subtitles** to write rich JSON, SRT, and VTT from the same cue
   identities.
4. **Generate production timeline** to reconcile approved script/storyboard,
   measured audio, and captions into one canonical clock.

The stage panel reports measured duration, cue count and quality, invalidated
artifacts, the last successful action, blockers, and the recommended next
action. Files are project-relative:

```text
artifacts/narration/active.json
artifacts/narration/audio/<segment-id>.wav
artifacts/narration/speech-timing.json
artifacts/narration/subtitles.json
artifacts/narration/subtitles.srt
artifacts/narration/subtitles.vtt
artifacts/production-timeline/active.json
artifacts/production-timeline/versions/v<version>.json
```

The project manifest advertises only current artifacts. Historical files and
versioned timelines remain available for inspection, but are not current input.

## Invalidation and legacy recovery

Changing or reapproving the script, changing approved storyboard linkage, or
regenerating audio invalidates dependent timing, caption exports, and the
production timeline. Retiming invalidates caption exports and the timeline;
re-exporting captions invalidates the timeline. Follow the stage panel's next
action until it reports **Ready for render**. Do not reuse an old file merely
because it still exists: currentness is determined by bound hashes and manifest
registration.

Projects containing `*.local-tts.json`, `local-tts`, or `mock-tts` narration
must select/configure `kokoro-local` and regenerate production audio. Legacy
metadata is preserved for diagnosis, but it cannot be promoted, aligned, or
rendered. A schema-1 storyboard must likewise be migrated to ordered
`scriptSectionIds`, imported as schema 2, reviewed, and freshly approved before
timeline generation.

## Caption synchronization and blocked recovery

Caption display intervals may differ from source word spans. The default permits
up to 300 ms displacement at each edge into neighboring speech, including a
delayed start or early end. Actual adjacent silence can supply additional display
time. Every cue still intersects its own speech, stays inside its measured
segment and phrase, and retains every aligned word in order. Source alignment,
text, WAV bytes and total audio duration do not change to fit captions.

Publication limits remain 42 characters per line, two lines, 20 characters per
second, 0.4–7 second cue durations and a 40 ms gap. Allocation reserves a complete
feasible continuation across segment joins and validates the final millisecond
clock shared by rich JSON, SRT, VTT and the caption analyzer.

When audio is verified but formatting fails, **Review caption failure** is the
primary guidance. Review the named segment/cue, constraint and remediation.
Available display time is a candidate-window upper bound (or actual serialized
interval); required display time appears only when that comparison is meaningful.
Layout, synchronization or missing-word-timing issues may have no seconds.
Missing or stale alignment without a formatting blocker still recommends
**Generate subtitle timing**.

**Retry subtitle timing** remains a secondary action when audio prerequisites
hold. An unchanged retry may reproduce the failure; re-alignment does not promise
to fix an allocation constraint. Correct upstream evidence or approved editorial
inputs through their normal workflow when warranted. A blocked subtitle action
is separate from an earlier named audio success. Failure survives reload and
keeps export/timeline/render readiness blocked; prior exports remain historical,
and WAVs are preserved. Successful timing clears failure, then subtitle export
and timeline generation restore their current successor artifacts.

## Opt-in disposable caption acceptance

From the repository root, explicitly opt in and supply a source project directory:

```bash
node --import tsx tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts --run --source-directory "/mnt/e/Video_Projects/double-slit-experiment-explained"
```

Run `npm run verify:narration-runtime` first. The copy verifier reuses that
existing offline verifier with the already installed Python environment, without
running uv synchronization, fetching packages or downloading models. If unavailable,
follow **Clean-machine setup** and **Offline verification** above, then explicitly
rerun. Existing `NARRATION_PYTHON`/`XDG_CACHE_HOME` overrides retain their meanings;
no application setting is added.

The check first inventories source project documents and WAV SHA-256 values,
then creates an independent writable copy under `/tmp`. Only that copy receives
normal timing → export → timeline operations through production startup and
typed routes. It never regenerates audio or forces approvals, narration state,
linkage or registrations. It verifies original documents/WAVs and copied WAVs
remain unchanged, preserves existing history, checks exact exported timestamps,
production analyzer limits, current coverage/registrations and representative
tight synchronization boundaries. The temporary copy is removed in cleanup.

Saved alignment is checked separately from normal timing generation, which can
regenerate alignment from unchanged audio. The report identifies which evidence
was used, text differences and any approved-text/storyboard-linkage blocker.
An editorial blocker remains blocked until corrected through normal reviewed
operations; numeric caption feasibility alone does not establish pipeline closure.
Synchronization measurements are not a claim of human audiovisual playback review.

Output is JSON: `verified` (exit 0), `blocked` (exit 1), or `unavailable`/`skipped`
(exit 2). `--help` describes the invocation without reading project media;
omitting `--run` reports an unexecuted skipped check. Missing source media or
runtime produces actionable setup guidance and remains **unexecuted**, never a
passing real-media result. Preserve the report when collecting acceptance evidence.

## Render-package boundary

This workflow stops at a validated canonical production timeline. It does not
author the creative HyperFrames composition or make the default renderer
available. The later `agent-render-package-handoff` change owns the frozen,
versioned agent-authored render package that consumes the timeline, narration,
captions, and registered assets. Until then, the shell intentionally retains
its typed renderer/package-unavailable response.
