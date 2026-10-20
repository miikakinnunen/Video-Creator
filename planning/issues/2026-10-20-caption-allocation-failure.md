# Issues — 2026-10-20

## Issue 1: Caption allocation rejects feasible narration and offers a retry loop

Status: Unsolved — investigated; proposal created at [fix-caption-display-allocation](../../openspec/changes/fix-caption-display-allocation/proposal.md). Implementation and pipeline verification remain pending; current triage evidence is in [investigation.md](../../openspec/changes/fix-caption-display-allocation/investigation.md).

Description:

Generating subtitle timing for `/mnt/e/Video_Projects/double-slit-experiment-explained` fails with:

> Caption text cannot fit reading-speed, line, duration and safe-gap limits within measured audio. Regenerate timing or revise narration upstream.

The UI repeats that message without the affected segment/cue or available/required display time, reports missing subtitle timing, and recommends **Generate speech timing** again. It also displays a previous **Regenerate segment succeeded** outcome, which can be mistaken for successful subtitle generation. The user has no clear way to distinguish an allocation defect from genuinely infeasible speech or bad alignment.

The investigation reproduced rejection of all six saved narration segments by the current production formatter. A small independent example also fails despite a valid display allocation. This is an application defect; the evidence does not justify asking the user to rewrite this project's script or regenerate its audio first.

Impact:

The user cannot complete subtitle export, the canonical production timeline, or subsequent package/render work. Repeating timing generation against unchanged evidence can reproduce the failure. Generic recovery guidance can lead to unnecessary editorial changes and audio regeneration.

Evidence:

- Production options in `src/narration/narration-subtitle-service.ts` are 42 characters per line, two lines, 20 characters per second, 0.4–7 second cue duration, and a 0.04 second safe gap.
- All six saved `inputAudioHash` values in the project's `artifacts/narration/speech-timing.json` match the current WAV bytes. The saved alignment is older than the latest narration state, but its audio hashes still match; age alone does not establish stale alignment.
- Narration segment text densities range from approximately 16.81 to 17.54 characters per second. This is contextual evidence, not proof of local cue feasibility.
- Running `formatCaptionCues` against each saved timing segment with production options reproduces `timing-limits-unsatisfied` for `script-hook`, `script-context`, `script-timeline`, `script-why-it-matters`, `script-competing-interpretations`, and `script-grounded-conclusion`.
- `src/narration/caption-formatter.ts:83–105` caps candidate starts at the first aligned word start, rejects candidates whose last word ends after the next permitted cue boundary, and carries a scalar latest-start feasibility value into forward selection. Touching aligned words/phrases can conflict with the required display gap; forward selection also fails to find a feasible allocation for the opening segment in the diagnostic variant.
- In a temporary diagnostic variant, relaxing the first-word-start/full-word-end display constraints formats five segments while preserving their aligned text, all source timing inputs, audio bounds, and the existing caption limits. An explicit allocation of the opening segment's final two cues establishes feasibility for that segment too. The six diagnostic results total 147 cues, with reading speed at most 20 cps and gaps at least 40 ms. The opening example ends one caption 298 ms before its last aligned word ends; this is a display choice, not modified source timing.
- This diagnostic is not a general algorithm, a production fix, or a full timing/export/timeline verification. It preserves saved alignment text; it does not establish exact equality between transcription and approved script text.
- `src/frontend/App.tsx` renders narration issue messages without their existing segment/cue/duration/remediation fields. `src/narration/narration-subtitle-service.ts` already carries these fields for formatting failures.
- The narration state captured during investigation contains no `captionFormattingIssues`, following segment regeneration. The reported error was independently reproduced from saved alignment; do not claim the snapshot still contains the original failed-action record.

### Minimal reproduction independent of project media

Call `formatCaptionCues` with production options and a two-second segment containing two phrases, each with one word:

| Phrase | Word text | Aligned start | Aligned end |
|---|---|---|---|
| `one` | `One.` | 0 s | 1 s |
| `two` | `Two.` | 1 s | 2 s |

Current result: `failed`, `timing-limits-unsatisfied`.

A valid display allocation is `One.` at 0–1 s and `Two.` at 1.04–2 s. Both cues satisfy readability, line, duration, gap and audio-bound limits without altering word alignment or text. The second caption begins 40 ms after its first aligned word starts. Existing source-alignment spans should not be mistaken for mandatory exact display spans.

### Investigation artifacts and side effects

Temporary evidence is under `/tmp/double-slit-caption-investigation/`:

- `active.json` and `speech-timing.json`: read-only copies of the project's narration documents.
- `probe.mjs`: exercises production formatting and diagnostic constraint variants.
- `verify.mjs` and `diagnostic-formatter.mjs`: temporary feasibility experiments; the opening allocation is explicitly supplied, not discovered by a completed algorithm.
- `findings.json`: verified per-segment cue counts/limits and the minimal example.

Reproduce from the repository root with:

```bash
node --import tsx /tmp/double-slit-caption-investigation/probe.mjs
node --import tsx /tmp/double-slit-caption-investigation/verify.mjs
```

These paths are temporary and may disappear. The minimal example above is the durable reproduction; create a compact synthetic regression fixture before relying on `/tmp` or the external project.

Captured document SHA-256 values:

- `active.json`: `9723a02bf7ec2097f0c2343227cdf68d25270a2f758f3d8d127061bcfcfd5921`
- `speech-timing.json`: `cd99844621739b089f68eb4653e8d4edb4189473b13fa2ed8a1a9aeb30c01137`

Both source documents remained byte-identical to their captured copies through investigation. No project files, audio, application source, approvals or registrations were changed. Only temporary diagnostic files were created. The normal application test suite and real media pipeline were not run during this investigation.

Solution proposal:

1. Add synthetic regression coverage under `tests/26_align-caption-quality-contracts/` for touching phrases/words, display starts slightly after aligned word starts, and allocation requiring earlier display of a later cue. Include a compact case reproducing the opening segment's forward-selection failure. Start with public `formatCaptionCues` behavior rather than testing internal implementation details.
2. Rework candidate feasibility and selection in `src/narration/caption-formatter.ts` so display intervals can differ appropriately from source word spans. Preserve all text and source timing, chronological order, audio bounds, existing line/duration limits, 20 cps and 40 ms gaps. Use sufficient lookahead/backtracking or another deterministic allocation strategy to avoid rejecting a feasible suffix after choosing a locally preferred split. Bound display drift explicitly; the temporary relaxation is not a shipping design.
3. Check the existing caption design clarification in `openspec/changes/archive/2026-10-16-align-caption-quality-contracts/ARCHITECTURE.md`: shorter display intervals than source word spans are permitted when readability and duration limits hold. Define synchronization behavior clearly and include genuinely impossible inputs that must remain blocked. Avoid arbitrary caption shifting merely to pass numeric limits.
4. Verify the actual service path in `generateSubtitleTiming`, global cue offset/gap handling, and `generateSubtitleExportBundle`. Rich JSON, SRT and VTT must share matching rounded intervals that also pass the production caption analyzer. Successful regeneration must clear durable failure state and restore current registrations; failed attempts must preserve successful history and block readiness truthfully.
5. Improve the narration issue presentation in `src/frontend/App.tsx` to show affected segment/cue, available/required display time when meaningful, and actionable recovery. Label earlier audio success separately from subtitle failure. Review the next-action derivation in `src/narration/narration-stage.ts`; a persistent formatting failure should not imply an unchanged retry is guaranteed to help. Distinguish a formatting failure from missing alignment while preserving explicit retry capability.
6. Run focused formatter/narration/timeline/export/quality tests, then the TypeScript build and full suite in an environment that correctly captures subprocess output. Add mounted UI coverage for the clarified failure state. Existing caption-change records document restricted-sandbox subprocess-output failures; do not confuse those with formatter correctness.
7. Verify on a disposable copy of the double-slit project through normal service boundaries. Keep original script, audio, approvals and historical outputs intact. Confirm successful timing → subtitle export → production timeline without relaxing policy. Any later update of the user's original project should use the normal application operations and required filesystem authorization, not hand-edited active files or registrations.

Acceptance criteria:

- The minimal two-phrase example and synthetic forward-allocation regression succeed deterministically under unchanged production limits.
- Truly infeasible speech still produces a durable, specific blocked result; no text is dropped or silently rewritten.
- The double-slit evidence can complete the normal timing/export/timeline path on a disposable project copy, with unchanged source WAVs and consistent rich/SRT/VTT timestamps.
- Failure presentation identifies the affected content and the failed subtitle operation without implying an earlier audio-generation success means captions succeeded.
- Relevant regression checks, build and full suite pass; report separately any opt-in media checks not executed.
