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

### Independent acoustic scene edges

Timeline generation verifies silence in the original PCM before inserting a scene
pause. A fully quiet aligned gap can be verified directly. Conflicting or
touching word ranges can require the pinned independent acoustic model. Install
its CPU-only assets explicitly from the repository root.

```bash
uv sync --project runtime/narration
uv run --project runtime/narration python scripts/setup_acoustic_alignment.py
```

The helper installs `Xenova/wav2vec2-large-xlsr-53-english` revision
`1069a135be5e7a72b173421acc29111b0763adf8`, including the 317.5 MB quantized
ONNX model. It verifies every pinned SHA-256 before installing atomically and
reuses an already verified installation. The default directory is
`${XDG_CACHE_HOME:-$HOME/.cache}/video-creator/narration/acoustic-edges/wav2vec2-large-xlsr-53-english-1069a135`.
For an offline installation, pass `--source-directory /path/to/downloaded-files`;
the four filenames and hashes are in `runtime/narration/runtime-manifest.json`.
Once the pinned Python environment is installed, use its interpreter directly
to install from local files without running uv provisioning.

```bash
runtime/narration/.venv/bin/python -B scripts/setup_acoustic_alignment.py --source-directory /path/to/downloaded-files
```

An explicit `--model-directory` must match the embedding caller's typed
`speechEdgeOptions.modelDirectory`; ordinary startup uses the default cache.

The independent worker requires the pinned Python 3.12.13, NumPy 2.2.6 and
ONNX Runtime 1.27.0 environment, plus FFmpeg on `PATH`. Existing
`NARRATION_PYTHON` and `XDG_CACHE_HOME` settings retain their meanings. There is
no new credential, GPU, service, environment variable or settings screen.
`npm run verify:narration-runtime` verifies the source narration baseline;
**Generate production timeline** and opening a boundary review validate the
acoustic model and runtime when they need fresh measurements. Run
`ffmpeg -version` and `ffprobe -version` in the backend's environment. Check
that `NARRATION_PYTHON`, if set, points to the pinned interpreter and that the
backend sees the same `XDG_CACHE_HOME` as the setup command. The application
never downloads acoustic assets automatically.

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

Before generation, review numeric spoken previews and required currency/date
choices in **Numeric pronunciation**. See the [numeric speech guide](numeric-speech.md)
for supported families, defaults, existing-audio confirmation and revocation.

For eligible rejected phrases, the panel highlights the exact occurrence in
the approved script and shows what the speech provider will receive. Use
**Use wording as written** to send that phrase unchanged, or **Set spoken
wording** for an equivalent pronunciation, such as changing “July twenty
fourth” to “July twenty-fourth.” Check the preview and save. The choice applies
to that occurrence. The approved script and caption wording stay the same.
If the meaning needs to change, edit and reapprove the script.

1. **Generate narration** to create or replace all segment WAVs, or regenerate
   one segment when only that section changed.
2. **Generate subtitle timing** to align the approved text to verified audio
   and create phrase/word timing plus formatted cues.
3. **Export subtitles** to write rich JSON, SRT, and VTT from the same cue
   identities.
4. **Generate production timeline** to reconcile approved script/storyboard,
   measured audio, and captions into one paced production clock.
5. In **Render**, prepare a successor package request, author/import the package,
   inspect its preview and approve its exact version/hash, then render.

Saving or revoking a choice updates readiness immediately and leaves generation
to the operator. When a change or revocation makes an existing recording stale,
resolve any reopened blocker and regenerate the affected segment. Other
unresolved sections can still block full generation. Run **Generate subtitle
timing** and **Export subtitles** after the affected narration is current.

If timing reports a mismatch, compare the expected spoken wording to the
observed words. Use **Listen to original audio** when the panel offers a
measured excerpt. If the recording says something different, correct the
pronunciation or approved script and explicitly regenerate the affected
segment. If the recording is right and recognition is wrong, retry subtitle
timing. Cached refresh reuses the same recognition. Missing measured support,
ambiguous recognition, and unsafe scene cuts still require their own recovery.

### Intended caption wording and cached refresh

Captions select approved script spelling and case for accepted one-to-one
correspondence, retaining measured punctuation. Raw recognition, word/phrase
identities, confidence, timestamps and source WAVs remain unchanged. Existing
reviewed spelling families include `Schrödinger`/`Schrodinger` and the complete
`Geiger counter`/`jiger counter` expression. Numeric and compound expressions
with different token counts keep their measured representation and indivisible
timing; the system does not fabricate word timestamps to match script spelling.

An unlisted substitution can qualify at a sentence start, end or interior:

- It must replace one measured word with one approved nonnumeric, non-negation
  word in a complete monotonic segment correspondence.
- At least four exact original lexical anchors must establish its context in
  the same approved sentence and narration section. Each side is searched for
  contiguous anchors up to eight neighboring positions; at least two anchors
  must be consecutive on one side. All four may follow a sentence-start word
  or precede a sentence-end word. Selection uses the nearest four anchors,
  preferring the preceding anchor on a distance tie, retaining two-before/two-after
  proof when available.
- The selected anchor placement must be unique in both complete segment token
  sequences. Corrected lexical substitutes cannot become new anchor evidence.
  Repeated/insufficient context, adjacent unresolved substitutions, missing or
  extra words, numeric or negation changes, and unsafe/duplicate/bundled
  replacement measurements block with observed/approved wording and measured
  identities/ranges. Reviewed spelling also needs individual word measurements
  when it would change caption wording.

At a sentence edge, subtitle generation or cached refresh can recover an
approved break that recognition marked differently. The automatic rule requires
two consecutive exact original words on each side, unique placement in the
approved and recognized text, and distinct, nonoverlapping measurements at the
join. Successful recovery records the original words and times in the correction
details and source caption JSON.

If automatic correction is blocked but one safe break can be reviewed,
Narration & Subtitles shows the observed and proposed passages. Choose **Listen
to original audio** and play the complete excerpt across the mismatched wording
and break. Then choose **Confirm wording and sentence break** and **Refresh
captions from existing alignment**. The saved decision remains available after
reload for the same approved script, recording and raw alignment. Refresh
publishes the captions and retains the original recording and recognition.

If the break is ambiguous or the full original excerpt is unavailable, use
**Retry subtitle timing** for a recognition problem. Restore the original WAV
and reload if the recording is temporarily unavailable. If the recording
contains incorrect speech, regenerate only the affected segment and generate
subtitle timing again.

Correction details preserve the measured support for intended caption wording.
Production scene cuts still require independent acoustic reference,
cut-confidence and PCM checks. When those checks block progression, follow the
scene-specific recovery guidance.

To refresh an existing project without TTS or Whisper inference:

1. Keep the current script approval, verified source audio and reusable raw
   alignment. In Narration/Subtitles, choose the secondary **Refresh captions
   from existing alignment** control.
2. If alignment is missing or stale, follow its prerequisite guidance and use
   **Generate subtitle timing**. Cached refresh never silently selects fresh
   alignment or audio generation. Invalid refresh modes are rejected.
3. After successful refresh, **Export subtitles**, then **Generate production
   timeline** and prepare/review/approve a successor render package. Refresh
   invalidates dependent exports and pacing; existing files alone do not prove
   current readiness.

The typed client accepts
`client.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })`.
The existing `POST /api/projects/:projectId/narration/timing` accepts the JSON
body `{"alignmentMode":"reuse-current"}`. The typed `runNarrationCommand`
`timing` operation and narration service accept the same `alignmentMode` option
alongside their existing dependencies/project input. An omitted mode or
`"generate"` retains ordinary alignment generation.

Historical correction envelopes use `schemaVersion: 1` and `algorithmVersion: 2`,
binding raw timing/audio and approved-text hashes to measured IDs/ranges,
original/effective text, anchor IDs and the approved lexical token index.
The correction `basis` is `exact-spelling`, `reviewed-spelling`, `sentence-start`,
`interior` or `sentence-end`; contextual positions within the first/last two
tokens of the approved sentence are labeled start/end. Existing algorithm-1 and algorithm-2
envelopes retain their original validation semantics and are never rewritten on
read. Explicit refresh creates a current-policy successor from raw alignment;
unsupported, tampered or stale proof requests refresh instead of being silently
reinterpreted. If raw alignment itself is unsafe, regenerate it explicitly.

Successful prior captions remain under `artifacts/narration/versions/v<N>/`;
prior timing is retained in `artifacts/narration/timing-history/`. Failed refresh
preserves successful history and reports the current blocker. Listening warnings
survive export and restart; old approved package bytes remain historical and
unchanged. No new model, credential, setting or download is needed for cached
refresh.

### Version-3 source-caption spans and storage recovery

Explicit generation/refresh now produces `schemaVersion: 2`, `algorithmVersion: 3`
reconciliation when individual measured words are available. Exact phrase-only
alignment remains readable under its existing contract; caption formatting still
requires word timing. Frozen algorithm-1/2 reads never migrate on access.

A bounded recognition conflict can use approved script wording with at most
four lexical tokens on each side and three seconds of positive measured support.
Require at least four unique exact original anchors within eight lexical
positions per side; additional original context in that window can distinguish
repeated nearest anchors. Sentence-edge spans also require an original measured
sentence envelope. Numeric/negation differences remain protected except existing
reviewed equivalences. Section correspondence is limited to 2,000,000 grid cells;
split oversized narration sections rather than widening repair limits.
Replacement text is one timed unit with measured outer support, without internal
word measurements. Removals retain raw evidence; ordinary omissions require a
positive anchor gap. A single missing `a` or `an` with touching anchors may instead
share the following exact, individually measured nonprotected word's whole positive
support, in the same approved sentence. The resulting “a neighbor” span is
indivisible; no internal article timestamp is claimed. Unique original context,
three-second support and publication/scene-boundary constraints still apply.
The article may be absent from the spoken audio: approved caption wording is
accepted automatically, without a listening approval or script edit. Other
unsupported omissions remain blocked. No change is made to original audio, raw
words or confidence.

This extension is identified by policy
`missingArticleSupport: "following-measured-word-v1"`. Historical algorithm-3
proofs without that marker retain their original strict omission rules on read.
Explicit generation or cached refresh creates a successor under the current
policy; unsupported/tampered proof never upgrades itself on read.

Source JSON/SRT/VTT consume the same effective wording and allocation. A span
that cannot fit line, reading-speed, duration, gap or synchronization limits
reports its actual text/support; retry does not relax those limits. Source span
success alone does not establish a safe acoustic cut. Semantic/pacing readers
consume complete approved spans with original support; source-to-production mapping
moves each whole span into paced JSON/SRT/VTT and frozen package inputs. A scene
boundary cannot cut inside “a neighbor” without independently measured internal
support. Impossible boundaries or formatting return exact scene/span recovery;
no caption bridges an inserted pause. Previous approved package bytes stay intact
and changed source/paced identities require a successor request/package.

Narration shows accepted original/approved passage, segment, source interval and
original IDs in expandable nonblocking correction details. On unresolved
correspondence, action results and reload retain the actual original conflict,
reason and available anchors/support. Prior successful actions/corrections remain
historical, not recovery success. Retrying unchanged recognition may reproduce
the same failure; retry timing for recognition errors or regenerate only the
affected narration section when actual speech is wrong. Runtime/model/confidence,
correspondence, publication-formatting/storage and acoustic-cut errors remain
distinct. No extra approval is required for accepted caption corrections.

The portable full pipeline and opt-in actual rendered-caption tests, copy-only
six-WAV probe and known real-project limitations are documented in
`tests/31_reconcile-anchored-caption-spans/fixtures/README.md`. The current real
Story of Jesus run publishes source captions for all six WAVs; independent acoustic
reference encoding still rejects recognized “12” before pacing/package creation.
That separately owned acoustic limitation is not repaired by caption bundling.

The project must allow read/write access to `artifacts/narration/` and its history
subdirectories. Default startup uses:

- `speech-alignment-raw.json`: independently reusable original recognition,
  retained even when approved-text correspondence fails; never caption readiness.
- `speech-timing.json`: current validated effective-timing successor.
- `speech-caption-failure.json`: source-bound original conflict (or `null` after
  successful timing recovery); prior diagnostics remain in `correspondence-history/`.
- `caption-publication.json`: pending/failed/complete publication barrier. A failed
  or interrupted caption write blocks readiness across restart. Successful cached
  refresh replaces it; do not edit a pending barrier to claim success.

Restore directory permissions/free space and retry **Refresh captions from existing
alignment** after a storage failure. Missing/stale/invalid raw alignment requires
ordinary timing generation. Runtime/model/confidence errors remain separate from
correspondence and caption-formatting errors. For unresolved recognition, inspect
the original passage/anchors and listen to the affected section; retry alignment
for bad recognition, or regenerate that section only if actual speech is wrong.
Keep correct approved wording; do not edit it to fit a recognition mistake.

### Natural scene pauses and pause-only tuning

The shared `defaultScenePacingPolicy` in
`src/timeline/scene-pacing-policy.ts` sets `scenePauseSeconds: 1` and
`sceneVisualLeadInSeconds: 0.4`. To tune total scene silence, edit the single
`scenePauseSeconds` value, restart the backend (`./stop.sh`, then `./start.sh`
when using the repository launcher), and refresh Narration/Subtitles. The old
policy is immediately stale. Run **Generate production timeline**, then prepare,
author/import, inspect, approve and render a successor package.

The target includes existing verified silence: 0.62s of natural silence needs
about 0.38s added for the 1.0s default. Longer silence stays intact. No automatic
pause is added at the beginning, end, within a scene, or at a section join inside
one scene. Explicit editorial pauses retain their complete requested durations
and count toward the scene target. With one second of total silence the outgoing
scene owns 0.6s and the incoming scene appears 0.4s before speech; for short gaps,
the incoming lead-in is capped at half the gap.

Current verified source WAVs, approved script/storyboard linkage, raw alignment
and source caption exports are prerequisites. Pause-only tuning reuses them;
it does not run TTS or source alignment. Valid current acoustic evidence is
cached inside the previously published timeline, including policy-stale history,
and reused after restart. Source, wording, timing, model/runtime or detector
changes invalidate that evidence. There is no separate project acoustic-cache
file to manage. A source-caption refresh, when needed for reviewed reconciliation,
can use `generateSubtitleTiming({ projectId, alignmentMode: "reuse-current" })`
or the typed narration command's `timing` operation with that option; default
timing generation still runs alignment. Refresh source exports afterward.
Correction warnings remain visible: intended caption wording does not prove
that the audio speaks that word.

Scripted callers may pass `pacingPolicyOverride: { scenePauseSeconds: 0.9 }` to
the runtime-backed `runTimelineCommand` `generate` operation. Its result records
the effective policy. Readiness and the standalone producer still compare with
their selected policy, so an override under a different default is intentionally
stale there. Select the same shared production policy before package authoring.
No project files need manual timing edits.

### Reviewing or omitting a scene pause

1. Run **Generate production timeline**. Each transition tries automatic
   verification first. If the model leaves speech-edge uncertainty and the
   boundary has an eligible point, Narration offers optional review. A current
   saved confirmation can supply the missing speech-edge judgment during
   generation.
2. To review, choose the server-provided point and listen to both the original
   clip and the proposed pause. Check that the marked point leaves both spoken
   passages intact. Save a listening confirmation and a note only if you can
   make that judgment. The timeline records operator judgment and the model's
   uncertainty. Run **Generate production timeline** explicitly to apply it.
3. Close the review or choose **Continue without this added pause** to proceed
   without saving a confirmation. When neither automatic verification nor a
   current eligible confirmation supplies a cut, recoverable uncertainty or an
   empty candidate list can produce a **pause omitted** outcome. Generation adds
   zero silence at that boundary, retains every source sample and existing gap,
   and maps an ordered visual switch without a silence lead-in. Narration shows
   the reason and the requested total, one second by default. A current timeline
   can advance to package preparation with omitted pauses.
4. To withdraw a saved choice, use **Revoke listening confirmation** and record
   the reason. A stale or revoked confirmation invalidates any current timeline
   that used it. Explicitly regenerate before preparing a successor package.
   The boundary can now be verified automatically or proceed with an omission.

Model setup, unreadable or changed source audio, stale timing, invalid scene or
word ownership, and corrupt review authority still stop generation. Restore
the named prerequisite before retrying.

### Source and production clocks

Original WAVs, raw recognition and source caption exports remain on the source
clock. Paced generation copies immutable native PCM ranges without trimming,
stretching or resynthesizing speech, schedules only the missing silence, and
maps captions and scene visibility onto the resulting production clock.
Every source sample is retained once and in order. Source duration alone is
therefore shorter than production duration when silence was inserted.

Current schema-5 pacing retains original measured word ranges and records
automatic, operator-reviewed and omitted-pause outcomes. Source-clock
displacement is validated independently of
the existing caption display slack; it does not relax 20 cps or other caption
publication limits. Active production JSON/SRT/VTT share one mapped global clock.
Outgoing captions clear by the visual switch; incoming captions wait for their
scene, and no cue spans artificial scene silence. Consumers use canonical
`sourceRanges`, `captionMappings` and `sceneVisibility`, not raw cumulative WAV
durations or one-file-per-scene assumptions.

Generation activates timeline, mapped captions, chunk registrations and evidence
as one coordinated successor. It preserves source files and approved package
history. Re-exporting source captions afterward makes pacing stale and requires
Generate timeline again; source-clock exports cannot replace a current mapped
set while leaving it ready.

### Pacing failures and recovery

The existing stage reports the affected scene/segment and preserves failures
across reload. Correct the named prerequisite, then retry Generate timeline:

| Issue | Recovery |
|---|---|
| `invalid-pacing-policy` | Set a finite positive pause and finite nonnegative visual lead-in; restart. |
| `pacing-tool-unavailable` | Install FFprobe/FFmpeg; run `uv sync --project runtime/narration` and the acoustic setup helper when named. Restore the configured Python/worker/model paths; runtime performs no download or unverified fallback. |
| `pacing-media-invalid` | Restore readable, current native source WAVs with their verified hashes/formats; regenerate affected source audio/timing only if those inputs actually changed. |
| `unsafe-scene-boundary` | Review the named storyboard narration, raw alignment and acoustic evidence. Fix ambiguous or missing ownership through the approved upstream workflow. Eligible uncertainty appears as optional listening review or a recorded omission. |
| `pacing-caption-formatting-failed` | Review the named cue/scene and publication constraint; preserve word timing and readability limits. |
| `pacing-storage-failed` | Restore readable/writable project and temporary storage, permissions and free space. Preserve versioned media/history and transaction journals for recovery. |
| `pacing-publication-failed` | Let the current generation owner finish; retry after restoring registration/storage access. Recovery rechecks upstream identities and will not overwrite newer state. |

For the local boundary review routes, `runtime-unavailable` identifies a setup
failure. A missing model reports that the pinned model is unavailable. A
checksum mismatch reports an invalid model identity. Preserve or move a damaged
cache before reinstalling. A worker failure also warrants checking the selected
Python, its pinned packages, and FFmpeg. Use the direct interpreter checks in
[first-use diagnostics](#numeric-speech-first-use-checks) on an offline machine.

Native WAV previews need readable, current registered PCM16 WAVs inside the
project. The server assembles bounded clips in memory. For `preview-unavailable`,
verify source access, format and the current binding, then reopen the review.
For `storage-failed`, restore the backend user's read, create, write and rename
access to `artifacts/production-timeline/` and `artifacts/narration/transactions/`.
Ensure the project and system temporary directories have free space and usable
permissions. Preserve `artifacts/production-timeline/boundary-reviews.json` and
the transaction journals. Restore compatible intact authority if the history is corrupt,
and reload the revision before explicitly retrying a save or revocation.

Interrupted publication journals live under
`artifacts/production-timeline/transactions/`. Generation invokes recovery;
pending or divergent state cannot become ready. If `.render-package-visuals.lock`
remains, verify its owner has stopped before clearing a stale owned lock. Do not
delete a live lock, committed history or unrelated temporary files. Tool, storage,
caption or source failures preserve the previous successful artifacts and never
advertise a partial successor as ready.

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
action through **Prepare package** and current package approval before rendering.
Do not reuse an old file merely
because it still exists: currentness is determined by bound hashes and manifest
registration.

Projects containing `*.local-tts.json`, `local-tts`, or `mock-tts` narration
must select/configure `kokoro-local` and regenerate production audio. Legacy
metadata is preserved for diagnosis, but it cannot be promoted, aligned, or
rendered. A schema-1 storyboard must likewise be migrated to ordered
`scriptSectionIds`, imported as schema 2, reviewed, and freshly approved before
timeline generation.

Legacy timelines and pacing schema/algorithm 1 remain readable as history;
current algorithm 2 requires explicit Generate timeline, then a newly inspected
and approved successor package. Reads do not rewrite historical data. To undo a
pause change, restore the previous shared policy, restart and repeat that sequence
from the unchanged source inputs. This does not accumulate silence: generation
always starts from source WAVs. Historical approved packages/renders remain
byte-identical; an exact render retry is allowed only when ordinary currentness
and approval checks still resolve that frozen package.

## Caption synchronization and blocked recovery

Caption display intervals may differ from source word spans. The default permits
up to 300 ms displacement at each edge into neighboring speech, including a
delayed start or early end. Actual adjacent silence can supply additional display
time. Every cue still intersects its own speech, stays inside its measured
segment, and retains every aligned word in order. A cue can span adjacent
artificial transcription phrases in that segment and retains their ordered
`phraseIds`; it never combines narration segments. Source alignment,
text, WAV bytes and total audio duration do not change to fit captions.

Publication limits remain 42 characters per line, two lines, 20 characters per
second, 0.4–7 second cue durations and a 40 ms gap. Allocation reserves a complete
feasible continuation across segment joins and validates the final millisecond
clock shared by rich JSON, SRT, VTT and the caption analyzer.

Grouping prefers at least five whitespace-delimited words and one second of
display time when feasible. These are soft preferences: natural sentence endings
and aligned pauses of at least 500 ms take priority, then the formatter reduces
short-word deficit, short-dwell deficit and unnecessary cue changes. Clause
punctuation and display-edge displacement break remaining ties deterministically.
A coherent longer phrase can stay together; five words is not a fixed cue size.

A short sentence such as “Yes.”, a genuinely paused date, a segment tail, or a
cue constrained by layout/synchronization can legitimately miss either target.
The hard floor remains 0.4 seconds. Missing a soft target alone does not block
readiness, trigger a new quality finding or justify changing speech speed. The
formatter's optional injected `preferredMinimumWords` (positive integer, default
5) and `preferredMinimumCueDurationSeconds` (finite positive seconds, default 1)
retain the same hard limits; even a preferred dwell above the hard maximum is
only an unattainable preference. There is no new operator setting.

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

The report compares the source's persisted rich-caption baseline with current
pure formatting of the same saved alignment. Supply a source with current saved
speech timing, verified WAVs and matching `artifacts/narration/subtitles.json`;
missing or mismatched comparison evidence is unavailable, never a passing result.
It includes every cue's text, global timestamps, whitespace word count and dwell,
per-segment totals and the passage intersecting 19–26 seconds. Short cues retain
natural/segment boundary context. Adjacent merge witnesses count concrete
hard-valid merges without crossing a natural boundary; this diagnostic is a
lower bound on avoidability, not a publication threshold.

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

## Updating captions on an existing project

Installing a new formatter does not rewrite saved captions or existing videos.
For unchanged verified narration, keep the WAVs and use these explicit operations:

1. **Refresh captions from existing alignment** when raw alignment is current,
   applying the current grouping and correction policy without speech inference.
   If alignment is missing or stale, use **Generate subtitle timing** instead;
   it re-aligns existing audio without regenerating TTS or changing speech speed.
2. **Export subtitles** to register matching rich JSON, SRT and VTT successors.
3. **Generate production timeline** to bind the current cue identities and clock.
4. Prepare a new render-package request, author/import its successor package,
   review it and approve that version through the existing
   [render-package workflow](render-package.md). Changed caption/timeline bindings
   make the prior package stale; do not edit its approved frozen files in place.
5. Render the approved current successor, then assess/reassess that new output
   through the existing [quality workflow](production-workflow-quality.md).
   Inspect playback for viewing comfort.

Prior approved packages, outputs and caption history remain available. Until a
successor is rendered, an existing video continues to show its original captions.

Long sections use bounded matching windows when the approved text and measured
words establish safe boundaries. When Narration reports an unsupported boundary,
conflicting order, or a work limit, inspect the affected section and the excerpts
or source interval in the blocker. Refreshing the same alignment repeats the
blocker. Retry subtitle timing if recognition is wrong. If the recording differs
from the approved script, regenerate the affected narration segment, then generate
subtitle timing. An eligible wording mismatch still offers listening and review
in Narration. Use **Refresh captions from existing alignment** to apply that
saved review.

The disposable acceptance check stops at exports/timeline and diagnostic caption
analysis; it does not author/approve a package, render video or establish human
playback acceptance. Package authoring and rendering retain their own prerequisites
and quality gates described in [render-package setup](render-package.md).

## Narration activation recovery

Explicit narration generation stages provider output under
`artifacts/narration/transactions/<transaction-id>/staging` before publishing.
Production WAVs are independently inspected with FFprobe and stored under
content-addressed audio filenames. Narration schema 3 records the exact speech
request, numeric plan and verified audio/provider binding; retained legacy
segments keep their original provenance. Previous plans and WAVs remain history.

The project filesystem must permit creation, atomic rename and removal in
`artifacts/narration`, plus updates to `project.json`. A narration-owned
`.narration-mutation.lock` prevents overlapping generation. Transaction
`journal.json` files retain checked backups and planned-write hashes for restart
recovery. Keep these journals: readers reject unfinished or malformed activation
and restore only recognized writes. Divergent newer files are preserved and
require operator reconciliation rather than being overwritten.

If a stopped process left the lock behind, first confirm that its `owner.json`
PID no longer belongs to a running narration operation. Remove only that stale
`owner.json` and the empty `.narration-mutation.lock` directory; keep all journals
and backups. Restore readable/writable storage, then read Narration again to run
recovery. Missing or invalid FFprobe/output returns a setup blocker without
activating claimed audio. Generation and recovery do not download dependencies.
After changing synthesis pronunciation intent, explicitly regenerate affected
segments; saving an intent alone does not replace audio.


## Numeric speech first-use checks

Use the [numeric speech guide](numeric-speech.md) for new versus existing audio,
limits, semantic validation and policy/history recovery. The same pinned runtime
manifest and existing configuration apply; do not install a second numeric model.

| Failure or observation | Check and recovery |
| --- | --- |
| `numeric-pronunciation-required` | Review the exact expression. Select a required currency/date interpretation or listen and confirm an existing recording. A new-synthesis default does not establish historical speech. |
| `numeric-expression-unsupported` / `numeric-semantic-conflict` | Check the complete expression and its meaning. Use a reviewed wording action when the panel offers it. For a recorded mismatch, compare the expected and observed words and follow the timing or narration recovery above. |
| `numeric-choice-stale`, unsupported policy/history, or changed source | Reload current pronunciation state. Review/revoke a supported stale decision using its fresh binding. Preserve unknown-version or damaged history for inspection; restore a compatible document/application version instead of hand-editing hashes. Explicitly regenerate affected audio for changed synthesis intent, or refresh cached captions for a retrospective choice when raw timing is current. |
| `narration-python-missing` or independent worker `pacing-tool-unavailable` | Confirm `runtime/narration/.venv/bin/python` exists, or correct the existing `NARRATION_PYTHON` override. Run `uv sync --project runtime/narration` explicitly; do not substitute an arbitrary system Python. |
| Missing/incompatible packages, including ONNX Runtime | Run the offline verifier below. Restore the pinned environment with `uv sync --project runtime/narration`. Acoustic worker requires Python 3.12.13, NumPy 2.2.6 and ONNX Runtime 1.27.0. Source narration also requires the manifest's Kokoro, Whisper and language packages. |
| Missing or invalid acoustic model identity | Run the explicit acoustic setup helper above; it checks all four pinned files. Preserve/repair the named cache installation. With an embedding caller's typed model-directory override, install to that exact directory. Ordinary startup uses the documented XDG cache; no numeric-specific directory switch exists. |
| Independent worker failed, or model could not verify contexts | This broad tool failure can mean missing Python/ONNX/FFmpeg or incompatible runtime/model assets; it is not evidence of an unsafe cut or a precise diagnosis of the missing binary. Check all commands below and the pinned cache before retrying. Install FFmpeg/FFprobe if absent. Once tools are usable, an actual `unsafe-scene-boundary` still requires source/acoustic review. |
| Missing/unusable FFprobe, `pacing-tool-unavailable` during media materialization, or `numeric-runtime-unavailable` during audio verification | Ensure both `ffprobe -version` and `ffmpeg -version` succeed in the backend's PATH. Install/repair FFmpeg/FFprobe before retrying explicit generation. Preview slicing itself does not need these binaries. |
| `numeric-preview-unavailable` | Restore the exact current registered PCM16 WAV and original complete measured support. Reload and listen again; missing/stale/path-escaping/oversized/unsupported media cannot authorize listening confirmation. Do not supply a file path or guessed timestamps. |
| `numeric-storage-failed` / `pacing-storage-failed`, or unresolved activation | Restore read/write/create/rename/remove access and free space for `artifacts/narration`, `project.json` and the configured temporary directory. Keep immutable history and recovery journals. Follow activation recovery above; never remove a lock while its operation is running. Reload before retrying a possibly committed mutation. |

From the repository root, inspect the installed environment **without syncing or
downloading anything**:

```bash
runtime/narration/.venv/bin/python -B scripts/verify_narration_runtime.py --json
runtime/narration/.venv/bin/python -B -c 'import platform, numpy, onnxruntime; print(platform.python_version(), numpy.__version__, onnxruntime.__version__)'
ffmpeg -version
ffprobe -version
```

If `NARRATION_PYTHON` is set, use that executable for the two Python checks and
confirm its versions match the manifest. `XDG_CACHE_HOME` must match the backend
process's environment. `npm run verify:narration-runtime` is the normal convenience
command after setup; the direct commands above also work when checking an offline
installation without allowing uv to provision a missing environment.

The narration verifier checks source narration assets and packages. It does not
certify acoustic cut safety or verify the optional acoustic model's four hashes;
Generate timeline's independent adapter verifies those before worker launch when
needed. A strict verified quiet gap or compatible current cached evidence can be
used without an acoustic model invocation. Model/runtime failure never forces
resynthesis, recognition, a mock fallback or a download.
