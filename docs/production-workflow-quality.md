# Production Workflow and Quality Review

This guide covers the operator path from a frozen render package to a reviewed
publish candidate. The application runs deterministic local work; Codex and the
repo-versioned `video-render-package` skill author the package outside the app.

## Operator workflow

1. Open a project and select **Render**.
2. Select **Request render package**. Use the displayed request with the
   repo-versioned `video-render-package` skill in Codex. The application does
   not launch or supervise Codex.
3. Refresh the task, inspect its result, and select **Import render package**.
   Review the package version/hash, previews, warnings, attribution, and exact
   upstream identities. Rerun external authoring if the task failed or inputs
   changed.
4. Select **Approve current render package**. Approval applies only to the
   displayed immutable version and hash.
5. Select **Start render**. Preflight checks the exact approval and package,
   project assets, HyperFrames/browser, FFmpeg/FFprobe, and free disk space.
6. When the technical MP4 succeeds, select **Assess technical render**. Inspect
   all measurements and findings, detected tool versions, attribution evidence,
   and the representative frame thumbnails.
7. Reject or request changes on any current exact report, including a failed
   report, with a non-blank explanation. These decisions preserve the output
   and its quality classification and do not require acceptance evidence.
8. To accept a passing report, visually review its frames and accept the exact
   current set as the baseline. Complete every human checklist item, disposition
   every warning, and then accept. Only an acceptance tied to the exact current
   report, output, frame set, and baseline can become a publish candidate.

A failed import, render, or assessment does not replace the last successful
output. Resolve the typed recovery message and retry the exact current package,
or author and approve a successor when the creative inputs need to change.

Assessment tracks the real queued/running job for up to 120 seconds, polling
from 500 ms with backoff capped at 2 seconds. Only genuine success starts a
separate 30-second wait for that assessment's exact published report. The new
report replaces prior evidence automatically; success alone does not mean the
video passed quality checks.

If tracking runs out of time or a read fails, Render releases its loading state,
keeps the last-known assessment identity and status, and marks the old report as
prior evidence. Use **Resume assessment tracking** or **Refresh Render** to
observe the same job again without starting another assessment. Navigating away
detaches observation without cancelling the backend job; returning to Render
allows read-only resumption. Failed/interrupted jobs show their actual recovery
message. Prior, missing, stale, or mismatched reports cannot receive a new
publish-review decision.

If another assessment starts for the same output after the previous one was
applied, refresh Render and resume the new assessment. The completed observer
does not override the new backend job.

## Findings and correction guidance

Render shows a concise outcome, report/assessment identity and creation time,
followed by checks with measured values, units and recorded policy thresholds.
Failed checks are counted once per check, independently of repeated cue
findings. Passed, warning and unavailable checks remain distinct.

Expand each finding group to inspect every finding ID, cue/scene ID, message,
severity and recovery value. Aggregate findings stay separate from individual
cue findings. **Recorded tools and measurements** and **Raw quality diagnostics**
retain the full evidence, including unknown check values.

Select the render-package handoff that imported the assessed package, then use
**Prepare correction guidance**. This read-only operation binds the selected
task, package version/hash, exact output/attempt, report/hash, assessment and
policy. It never changes a package or silently selects a different task. If the
scope is stale or mismatched, refresh the evidence or select the matching task;
the technical output and readable report remain available.

Review and copy the **Scoped correction brief** for external authoring. If the
clipboard is unavailable, select and copy the displayed text manually. The
subsequent steps remain explicit: **Import corrected package → Approve current
package → Render approved package → Reassess exact output**. Navigating away,
changing the task, or replacing the report clears the old brief and discards
late guidance responses.

Caption-timing findings offer **Open Narration & Subtitles**. Regenerate the
upstream captions/exports and timeline, then prepare a new package request with
refreshed identities. Package layout/motion findings use scoped successor
authoring while preserving supplied approved input bytes. Loudness/true-peak
findings may need application audio mastering; package editing alone does not
promise a repair. Unknown recovery codes receive manual guidance.

Technical render success remains visible while quality work needs attention.
The next action distinguishes assess, track/resume, correct findings, restore
stale/unavailable evidence, complete human review and download accepted output.
Project health counts unresolved quality work once. **Review & Publish** keeps
deliverables available and links to the owning Render assessment, correction
or human-review section; assessment and review controls stay in Render.

## Clean-machine prerequisites

- Node.js 22 or newer, npm, and repository dependencies installed with
  `npm install`.
- The repository-pinned HyperFrames package and its managed browser. If its
  managed browser is unavailable, install Chrome/Chromium or provide an
  existing supported `CHROME_PATH` or `CHROME_BIN` configuration.
- `ffmpeg` and `ffprobe` on `PATH`. FFmpeg must provide `blackdetect`,
  `freezedetect`, and `ebur128` (including true-peak output).
- At least 1 GiB (1,073,741,824 bytes) free on the project filesystem.
- For production narration, the dependencies in
  [narration-runtime.md](narration-runtime.md).

Check a fresh machine with:

```bash
ffmpeg -filters
ffprobe -version
npm run verify:narration-runtime
npm run test:render-smoke
```

Missing binaries, filters, browser support, or disk capacity are reported as
typed blocked state with setup or retry guidance. The runtime does not silently
substitute a global HyperFrames installation or a hosted analyzer.

## Browser workflow verification

Install repository dependencies with `npm install`, make Google Chrome
available on `PATH`, and run:

```bash
npm run test:e2e
```

The Playwright configuration uses the installed Chrome channel; it does not
download a separate browser. The deterministic smoke serves the frontend on
`127.0.0.1:4173`, keeps test artifacts under `/tmp`, uses the committed MP4 and
VTT fixtures, and verifies handoff switching, assessment reconciliation,
terminal render presentation, all three review outcomes, media metadata,
captions, and download response metadata. FFmpeg and FFprobe are not required
for this browser-only smoke because it consumes existing media. Run the focused
Fastify output-delivery tests or the full suite alongside it to verify the
contained filesystem and byte-range boundary.

## Version 1 automated thresholds

Every report records the effective `publish-candidate-quality-policy.v1`:

| Check | Required result |
| --- | --- |
| Duration | Within 0.25 seconds of the package duration |
| Streams | At least one video stream and one audio stream |
| Render profile | Exact package width, height, and FPS |
| Unexpected black content | No span longer than 0.25 seconds |
| Unexpected frozen content | No span longer than 1.5 seconds |
| Caption coverage | 100% of required cues |
| Caption safe area | No cue outside 5% insets on any edge |
| Caption reading speed | At most 20 characters per second |
| Integrated loudness | From -18 to -14 LUFS, inclusive |
| True peak | At most -1 dBTP |
| Assets | Every required asset present and traceable |
| Representative frames | Every declared review point extracted and readable |

Rights warnings do not fail the automated gate, but each warning must receive
an explicit human disposition before acceptance.

## Candidate labels and report interpretation

- **Technical render** means the MP4 passed renderer integrity checks. It may
  still have a quality failure and is not ready to publish.
- **Review candidate** means every automated policy check and representative
  frame check passed with no blocking finding. A person must still review it.
- **Publish candidate** means the exact current review candidate has an active
  visual baseline, a complete intelligibility/readability checklist, a
  disposition for every warning, and an accepted review decision.

Read failed measurements together with their recovery action. Package/content
problems normally require a regenerated successor; a transient execution issue
may allow an exact-package retry. Tool and attribution sections state what was
actually measured and traced. They do not replace visual or editorial review.

## Representative sample

The pinned `Path of Exile 2 Representative Sample` is a 24.8-second production
proof with kinetic typography, a generated diagram/timeline, and approved
frozen media. Select it in the project browser and use the same Render controls
described above. The profile panel identifies the fixed scope and roles.

Run the same public production facade from the command line with:

```bash
npm run sample:production
```

The opt-in real integration test copies the committed sample to temporary
storage, renders and assesses it through default startup, verifies its MP4,
report, frames, captions, checklist, and attribution, and cleans up afterward:

```bash
npm run test:sample:production
```

## Baseline updates

Each representative frame shows its scene, semantic role, timestamp and
dimensions. **Seek** positions the displayed exact-output video at that moment;
**Open** uses the same identity-bound media route in a new tab.

The available comparison lists changed, missing, added and matched frames with
their current/accepted hashes. With no baseline, frames require explicit review;
unavailable comparison is shown as unavailable, never assumed matched.
Baseline acceptance records frame review for this exact report and is separate
from publish acceptance. A successor report resets the current review checklist
and requires explicit review rather than inheriting acceptance.

Accept a baseline only after viewing every current representative frame at its
declared scene/review point. Record reviewer, timestamp, and useful notes. A
changed frame set creates an immutable successor linked to the prior baseline;
it never overwrites prior evidence. Re-review visual differences before
accepting the successor. Old review decisions become stale when their output,
report, frames, inputs, or active baseline no longer match.

## Warnings, rights, rollback, and history

Asset attribution and rights metadata make package inputs traceable. They do
not decide copyright, fair use, licensing, or legal clearance. Keep uncertain
rights warnings visible and record the operator's disposition.

Packages, attempts, outputs, reports, baselines, and decisions are immutable
history. Rejection or **Request changes** preserves all evidence. A meaningful
package change creates a successor; the prior version remains inspectable. A
prior package may be activated and reapproved only when its exact upstream
inputs are still current. An interrupted attempt is recorded as failed and can
be retried as a new attempt only while the exact package remains current and
approved.
