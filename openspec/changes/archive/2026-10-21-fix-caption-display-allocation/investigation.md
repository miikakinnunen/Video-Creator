# Caption allocation investigation — 2026-10-20

## Conclusion

The issue warrants a focused corrective proposal. The current public formatter rejects the durable minimal example despite a valid display allocation. Source spans are being treated as required display spans, and the shell hides structured recovery evidence. The proposed synchronization correction agrees with the earlier archived design's permission to shorten caption display spans.

## Checks performed

Read `src/narration/caption-formatter.ts`, the timing/globalization/failure paths in `narration-subtitle-service.ts`, `narration-stage.ts`, narration UI summary, current caption allocation fixtures and relevant shipped specs. The current backward pass caps starts at the first word and requires the last word to finish before the suffix boundary; the forward pass then independently selects a preferred split/start. This establishes the touching-boundary defect; a separate forward-selection counterexample remains an implementation regression task.

Ran the production `formatCaptionCues` through `node --import tsx` with the production 42 chars × 2 lines, 20 cps, 0.4–7 second duration and 40 ms gap options:

| Input | Result |
|---|---|
| `One.` at 0–1 s, `Two.` at 1–2 s, separate phrases in a 2 s segment | `failed`, `timing-limits-unsatisfied` |
| `script-hook` (63 words) | same failure |
| `script-context` (253 words) | same failure |
| `script-timeline` (197 words) | same failure |
| `script-why-it-matters` (195 words) | same failure |
| `script-competing-interpretations` (138 words) | same failure |
| `script-grounded-conclusion` (126 words) | same failure |

A valid minimal display allocation is 0–1 s and 1.04–2 s; source words remain unchanged. This result is independent of the external project and temporary investigation files.

## Media identity

Read `/mnt/e/Video_Projects/double-slit-experiment-explained` without writing to it. All six current WAV SHA-256 values match saved timing `inputAudioHash` values. Current document SHA-256 values match the issue handoff:

- `artifacts/narration/active.json`: `9723a02bf7ec2097f0c2343227cdf68d25270a2f758f3d8d127061bcfcfd5921`
- `artifacts/narration/speech-timing.json`: `cd99844621739b089f68eb4653e8d4edb4189473b13fa2ed8a1a9aeb30c01137`

No narration/script/audio/approval/registration files were changed. The old `/tmp/double-slit-caption-investigation` directory is absent; this investigation does not rely on it.

## Bounded feasibility experiment

Ran an independent read-only millisecond recurrence over each saved segment. Candidate groups consist of contiguous words within one phrase and at most two greedily wrapped 42-character lines. Required duration is `max(400, ceil(text.length / 20 * 1000)) + 1` ms to leave a conservative rounding margin. Each display edge is within ±300 ms of its group's first-word start/last-word end, display positively intersects that speech span, duration is at most 7000 ms, adjacent displays have at least 40 ms gap and all displays stay within segment audio.

At each word boundary retain the earliest reachable completion from all candidate predecessor groups, using `S=max(0, previousEnd+40, firstStart-300, lastEnd-300-7000)` and `E=max(S+required,lastEnd-300,firstStart+1)`; accept only if `S<=min(firstStart+300,lastEnd-1)`, `E<=min(audioEnd,lastEnd+300)` and `E-S<=7000`. All six final boundaries were reachable. Wider windows of 500, 750 and 1000 ms were also probed and were unnecessary for reachability.

This was a feasibility experiment, not shipping code: it did not recover and independently validate a complete witness, globalize segment joins, run the export bundle/analyzer, or exercise normal service persistence and timeline generation. It establishes a plausible bounded design, not final success. The earlier handoff's 147-cue diagnostic was not rerun or independently validated here.

## Scope and evidence limits

No full test suite, build, alignment execution, normal media pipeline or mounted UI was run during triage. No equality claim is made between transcription and approved script. The active state is not claimed to contain the original failed-action record. Existing historical test evidence in PIL-31 is retained as historical evidence, not a passing check for this correction.

Proposal validation is recorded by the proposing run; implementation checks remain unchecked tasks. Synthetic tests must carry the durable regressions without requiring this mounted project.
