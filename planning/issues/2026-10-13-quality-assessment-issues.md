# Render assessment, workflow guidance, and video quality issues — 2026-10-13

This handoff records the investigation of the local Video Creator frontend at
`http://127.0.0.1:5173/?packageTaskId=local-shell-2` and the rendered World of
Warcraft Forever project. No fixes described below have been implemented.

## Scope and decisions

- Project root: `/home/miika/GitHub/video_creator`.
- Production project: `/mnt/e/Video_Projects/world-of-warcraft-forever`.
- Project ID: `fa082b56-c36b-4c1e-9336-df2b5c2689e0`.
- Handoff: `local-shell-2`; package: `world-of-warcraft-forever-editorial`, version 1.
- Package hash: `sha256:60e8e72ce3268f7cec1103c3d0a14597e5b3281ee78f8443b8efb09046df9686`.
- Successful render attempt: `local-shell-5`; output: `artifacts/render/outputs/local-shell-5.mp4`.
- Output hash: `sha256:ecb20b321fda61b75d5e97f9bb6f79481a18558508147cfa7ceb888c9f70d7f5`.
- User decision: **keep assessment and approval in Render, and keep Review & Publish as the deliverable-consumption surface**. Fix misleading guidance; moving these controls between steps is out of scope.
- User decision: include application workflow bugs, the current video's four quality failures, and its preview/render font mismatch.
- Quality policy changes, including relaxing frozen-span, caption, or loudness thresholds, are not authorized by these decisions. First repair behavior under the existing policy.

The intended lifecycle is technical render → automated assessment → correction
and rerender if needed → review candidate → representative-frame baseline and
human checklist → accepted publish candidate → deliverable download. Assessment
completion means analysis finished; it does not mean the video passed quality
checks or that the MP4 was modified. Publish acceptance records sign-off rather
than uploading the video to an external platform.

## Evidence and investigation side effects

- Existing assessments `quality-assessment-local-shell-7` and `quality-assessment-local-shell-9` completed successfully, but reported blocking quality findings.
- Reproducing `Assess technical render` created `quality-assessment-local-shell-11` and `quality-report-local-shell-12`. Assessment 11 was queued at `2026-10-13T07:22:03.008Z`, started at `07:22:04.538Z`, and completed at `07:22:34.308Z` (approximately 31.3 seconds from queueing).
- The reproduction did not render again, change the package or approved upstream inputs, accept a baseline, or submit a publish decision.
- The browser was recovered by navigating to Review & Publish and back to Render. It was left on Render with the loading state cleared and the current report loaded.
- Browser snapshots are in `.playwright-mcp/`, particularly `page-2026-10-13T07-22-05-093Z.yml` (assessment action) and `page-2026-10-13T07-45-53-196Z.yml` (recovered Render screen).
- Report 10 was inspected in detail at `/mnt/e/Video_Projects/world-of-warcraft-forever/artifacts/quality/reports/quality-report-local-shell-10/report.json`. Report 12 and assessment 11 are the newer reproduction evidence. Reports and extracted frames are application-owned; do not edit them directly.
- All 15 actual representative frames were visually inspected. Supplementary MP4 frame extracts were written to `/tmp/wow-render-scene5.png`, `/tmp/wow-render-scene13.png`, `/tmp/wow-render-final.png`, and `/tmp/wow-actual-contact.png`; these temporary files are not durable test fixtures.
- FFprobe confirmed H.264 video, AAC audio, 1920×1080, 30 fps, 304.875 seconds, and 26,676,518 bytes. The browser's video element loaded with `readyState: 4` and no media error. The only observed frontend console error was a favicon 404, which is not the cause of the assessment problem.
- Earlier authoring created the 15 scoped graphic declarations and the 95-member package. The user separately imported, approved, and rendered it. Prior producer checks passed, but did not establish compliance with the later publish-quality policy.
- Existing related history: `planning/issues/2026-07-21-render-outputs-issues.md` marks earlier assessment-refresh and decision-eligibility issues solved. Preserve that history; the current cases expose remaining/regressed behavior, especially long-running assessments and failed current reports.
- Application source files were not changed during investigation. Existing `.dev-server/` log/PID modifications were already present and are unrelated to this handoff.

## Issue 1: Assessment polling expires while the job is still running and reports false success

Status: Unsolved

Description:
The frontend allows eight assessment polls separated by 250 ms by default,
approximately two seconds of scheduled polling plus request time. A normal
assessment of this five-minute output takes about 25–31 seconds. Once the poll
budget expires, reconciliation returns a delayed-publication message that
unconditionally says the assessment succeeded, even if the last status was
queued or running. The old report stays visible and polling stops.

Impact:
Assessment appears ineffective; users cannot tell whether analysis is running,
finished, or failed, and may queue unnecessary repeat assessments or act on an
older report.

Evidence:
- Reproduced assessment 11 was still `running` while the UI said: `Assessment quality-assessment-local-shell-11 succeeded, but its authoritative report is not available yet. Use Refresh Render to retry.`
- The backend later published report 12 and marked assessment 11 succeeded.
- `src/frontend/App.tsx`: default poll settings near lines 78–79; `startAssessment` near line 2591; `reconcileAssessmentPublication` near line 2763 and unconditional timeout text near line 2787.
- `tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx` covers immediate success and short delayed publication, using zero poll intervals. Its timeout fixture already reports `succeeded`; it does not cover a production-duration running job.

Solution proposal:
Track execution and report publication as distinct states. Poll the exact
assessment through queued/running states with a realistic elapsed-time budget,
backoff, and cancellation on output/project changes. After terminal success,
reconcile the matching authoritative report. When a budget is exceeded, report
the actual last-known state and retain a resumable read rather than inventing
success. Add fake-timer frontend tests for a 30-second running assessment,
failure/interruption, delayed publication after genuine success, and navigation
or output changes. Verify automatic report replacement in the real frontend.

## Issue 2: Assessment timeout leaves global loading active and disables its suggested recovery

Status: Unsolved

Description:
Starting assessment dispatches the parent `stage-action-start`. The delayed
reconciliation path clears only the component's assessment pending flag and
never completes or refreshes the parent action. The page remains at `Loading
Render`; `Refresh Render` is disabled, although the timeout message instructs
the operator to click it. The assessment button becomes available again.

Impact:
The suggested recovery cannot be used and the screen remains busy after the
backend finishes. Repeated assessment clicks remain possible while the global
loading state is stuck.

Evidence:
- Browser evaluation after backend completion: `loadingMessages: ["Loading Render"]`, `refreshDisabled: true`.
- Switching to Review & Publish and back to Render cleared loading, enabled Refresh Render, and loaded 15 representative frames. This is a verified workaround, not a source fix.
- `src/frontend/App.tsx`: `startAssessment` at lines 2591–2629; parent action wiring near lines 369–370; refresh disabled by `stageLoading` near line 380.
- `src/frontend/app-state.ts`: `stage-action-start`, `stage-action-complete`, `stage-load-success`, and `workflow-refresh-success` transitions.

Solution proposal:
Ensure every assessment execution path releases its owning parent busy state,
including polling exhaustion and identity changes. Prefer explicit action
completion separate from evidence refresh; keep concurrency ownership so an
obsolete request cannot clear a newer action's loading state. Make recovery
available once active analysis has ended or tracking has been suspended. Extend
the timeout test to assert no stale `Loading Render`, an enabled recovery
control, and preserved prior evidence. Test unmount and project/output changes.

## Issue 3: Failed current reports cannot be rejected or sent back for changes in the frontend

Status: Unsolved

Description:
`currentReviewEvidenceAvailable` requires classification `review-candidate` or
`publish-candidate`. `reviewPrerequisites` applies that passing-report condition
to acceptance, rejection, and change requests alike. This current report has
blocking findings and remains `technical-render`, so even a reason cannot make
a negative decision eligible. The backend intentionally permits negative
decisions on current exact report/output evidence without a passing report.

Impact:
Users cannot record a rejection or request the corrections discovered by
assessment. The UI incorrectly asks for a passing report before allowing the
operator to state that the output needs changes.

Evidence:
- Render showed `Rejection prerequisites: Load a current passing quality report. Enter a rejection reason.` and an equivalent passing-report prerequisite for requested changes.
- `src/frontend/App.tsx`: eligibility definition near lines 2442–2448; shared prerequisite near line 2718.
- `src/quality/publish-candidate-quality-service.ts`: `submitReviewDecision` near line 242 uses `acceptancePrerequisites` only for acceptance and `negativeDecisionPrerequisites` for rejection/change requests.
- `openspec/specs/publish-candidate-quality/spec.md`: negative decisions require current exact evidence and an explanation; positive acceptance evidence is separate.

Solution proposal:
Separate current exact review evidence from passing acceptance evidence in the
frontend. Require a current report/output and non-blank reason for negative
decisions, including `technical-render` with blocking findings. Keep passing
report, baseline, checklist, and warning dispositions acceptance-only. Add
frontend matrix cases using a failed current report, stale report, missing
report, and valid/blank reasons. Extend the existing frontend tests and
`tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts`.

## Issue 4: Quality report hides pass/fail measurements and repeats ungrouped findings

Status: Unsolved

Description:
The main report view renders each measurement's check ID and tool/version but
omits its status, measured value, and threshold. Values are available only in
raw diagnostics. Every finding is rendered as a message alone, losing cue and
scene identity, severity, and recovery. Report 10 therefore appeared as almost
200 paragraphs, including 47 repeated reading-speed messages and 121 repeated
safe-area messages, with no concise assessment outcome.

Impact:
Users cannot readily identify the four failed checks, distinguish one shared
placement error from many independent problems, or understand what changed
after assessment.

Evidence:
- Browser evaluation counted 197 paragraphs in `Current quality report`.
- Report 10 contains statuses, values, policy thresholds, cue/scene IDs, severity, and recovery metadata that the UI does not expose usefully.
- `src/frontend/App.tsx`: `ProductionQualityWorkflow`, report measurement and finding maps near lines 2470–2500.
- `openspec/specs/local-frontend-backend-shell/spec.md`: completed assessment and review-candidate evidence requirements.

Solution proposal:
Render an explicit outcome such as `Assessment complete — 4 quality checks
failed` with the current report's time/identity. Show a compact check table with
pass/fail status, measurement, unit, and policy threshold. Group findings by
check/cause with affected cue/scene counts and expandable identified rows.
Preserve raw diagnostics for detailed investigation. Test the current
many-caption-failures shape, all-pass reports, warnings, and unavailable checks;
ensure grouping does not hide individual evidence.

## Issue 5: Stage guidance and project health ignore current quality blockers

Status: Unsolved

Description:
With a failed current quality report, Render still recommends `Start render`,
marks the technical render complete, and tells the user to continue to Review &
Publish. Project health reports `Needs attention: 0`. Review & Publish recommends
completing quality/publish gates but does not point back to the Render controls
where those actions live. The user explicitly chose to keep this stage split.

Impact:
The app sends the operator toward downloading an unapproved output or
rerendering unchanged inputs, while concealing the corrective work required.

Evidence:
- Live recommended-action text: `A technical render is available. Start render`.
- Completion text: `Continue to Review & Publish.`; health: `Needs attention 0`, `Stale 0`.
- `src/frontend/App.tsx`: `stagePrimaryAction` near line 621 and `ProjectHealth` near line 480.
- `src/backend/workflow-projection.ts`: `productionCards` near lines 178–185 treats current technical output as Render complete and Outputs ready without incorporating report blocking findings.
- `src/frontend/workflow-presentation.ts`: selected-stage summary and completion guidance.

Solution proposal:
Derive the next action and health summary from technical-output, assessment,
report, and review state together. Preserve technical render success while
showing failed quality checks as work requiring attention. Recommend assess
when unassessed, continue tracking when running, correct findings when failed,
human review when passing, and download when accepted. Keep controls in Render;
add a clear navigation action from Review & Publish to the relevant Render
section. Add projection/presentation tests for each state and the live failed
report. Do not relocate the stage responsibilities as part of this fix.

## Issue 6: Quality findings do not provide an actionable correction handoff

Status: Unsolved

Description:
Quality findings contain recovery values such as `regenerate-render-package`
and `revise-caption-timing`, but the frontend displays only their messages.
There is no finding-level control that directs the user to the appropriate
production stage or supplies scoped correction instructions for the external
author. A generic package rerun instruction is available elsewhere, but the
quality section does not bind recovery to the inspected failed output/report.

Impact:
After assessment identifies problems, users must reconstruct which changes
belong in the package, which require upstream narration/caption work, and how
to resume the import/approval/render loop.

Evidence:
- Report 10 finding metadata includes `regenerate-render-package` for safe area/frozen content/loudness and `revise-caption-timing` for fast cues.
- The report finding map in `src/frontend/App.tsx` renders only `message`.
- User reported uncertainty about what they are expected to do after assessment.
- Relevant boundaries: `src/production-workflow/production-workflow-service.ts`, `src/frontend/api-client.ts`, and the project-local render-package request contract.

Solution proposal:
Expose typed recovery actions alongside grouped findings. Package corrections
should provide a reviewable handoff tied to the current task, package, output,
and report identities with affected scenes and measurements. Caption timing
corrections should navigate to Narration & Subtitles and explain that changed
upstream identities require a refreshed package request. Show the subsequent
import → approval → render → reassess sequence. Preserve old packages/reports
and keep approval/rendering explicit. Test stale recovery evidence and mixed
package/upstream findings; do not directly rewrite application-owned JSON.

## Issue 7: Representative-frame review omits the context required for baseline acceptance

Status: Unsolved

Description:
Representative frames are displayed with the generic label
`representative-frame` and an image alt containing an internal frame ID. The
visible review UI omits readable scene labels and timestamp values even though
the report provides them. It also offers `Accept representative frame baseline`
without explaining what accepting the baseline establishes for later review.

Impact:
The user is asked to sign off a set of frames without enough context to relate
each frame to the video or understand the baseline operation.

Evidence:
- All 15 frame cards used the visible label `representative-frame`.
- Report entries include `timestampMs`, `sceneId`, `visualRequirementId`, dimensions, and byte identity.
- `src/frontend/App.tsx`: Representative frames section near line 2504.
- `openspec/specs/local-frontend-backend-shell/spec.md` requires representative thumbnails with timestamps and scene identities.

Solution proposal:
Show each frame's scene, semantic role, and human-readable timestamp, with a
video seek/open action using the selected exact output. Explain that baseline
acceptance records the reviewed frames and does not itself approve publication.
Surface available changed/missing/added baseline comparisons rather than
silently treating a successor as reviewed. Preserve exact frame/report hashes
when submitting acceptance. Test context rendering and changed-baseline review.

## Issue 8: Production quality input double-offsets globally timed caption cues

Status: Unsolved

Description:
The rich caption export uses global video timestamps. The production quality
adapter reads that export and adds the containing scene span's start time to
each cue again. This produces incorrect assessment input timestamps, including
values beyond the end of the video. This was verified through the current
export and the executed adapter's source transformation; it is not the cause of
the measured reading-speed failure because adding the same offset preserves
cue duration.

Impact:
Quality input no longer reflects the canonical video clock. Time-based
diagnostics or future cue/video alignment checks can identify the wrong moment
or an impossible interval.

Evidence:
- `src/quality/production-quality-runtime.ts`: `cueScenes` stores `span.startSeconds` near lines 133–135; cue start/end add it near lines 147–148.
- Current scene 3 starts at 36.395 s. Its first cue `cue-script-context-15` is already 36.435–38.435 s; the adapter calculates 72.830–74.830 s.
- Scene 15 starts at 280.589 s. Cue `cue-script-grounded-conclusion-114` is already 282.063–283.763 s; the adapter calculates 562.652–564.352 s for a 304.853-second timeline.
- `src/narration/subtitle-export-bundle.ts` writes those timestamps directly to SRT/VTT. `src/timeline/production-timeline-runtime.ts` explicitly subtracts segment offsets when adapting the same rich cues to segment-local timeline allocation, confirming the original export is global.

Solution proposal:
Preserve global rich cue start/end in quality input; use the timeline mapping
only to associate cue IDs with scene IDs. Make the timestamp domain explicit in
the adapter contract and reject out-of-range or unlinked current evidence
rather than inventing offsets. Add a production-runtime integration test with
multiple scenes within one narration segment and later narration segments,
checking exact cue intervals and containment in the canonical timeline. Do not
modify the approved caption source to compensate for the adapter bug.

## Issue 9: Rendered headings use a different font from the frozen package previews

Status: Unsolved

Description:
The frozen package previews show serif headings, while frames from the actual
application-rendered MP4 show sans-serif headings. The graphics and general
layout are present, but text metrics and wrapping differ; scene 14's heading
wraps in the MP4. The mismatch is reproduced. The exact cause of substitution
has not been isolated, so no particular renderer or font-loading fix is claimed.

Impact:
The approved preview does not faithfully represent the final render, reducing
confidence in visual approval and potentially introducing text-fit defects.

Evidence:
- Compare `render-package/previews/frame-08-at-125.1s.png` and `frame-15-at-269.3s.png` with actual frames in `artifacts/quality/frames/quality-assessment-local-shell-9/` for scenes 7 and 14.
- MP4 frame extracts for scenes 5 and 13 also show the sans-serif heading.
- Package `index.html` declares local `DejaVuSerif.ttf` and `DejaVuSans.ttf` under short CSS family names `Serif` and `Sans`; `h1` uses `Serif`.
- HyperFrames CLI used for producer proof: 0.7.26. Relevant local adapter: `src/render/production-render-runtime.ts`; renderer integration: `src/render/production-render-tool-adapters.ts` and `src/render/production-renderer-package-adapters.ts`.

Solution proposal:
Reproduce a short sample through the same application render adapter and
snapshot path, logging actual computed heading font family, loaded font faces,
resource resolution, and any HyperFrames font rewriting. Compare the frozen
imported package with the candidate bytes before blaming a different source.
Check whether generic-looking family aliases need distinct quoted family names
and whether font readiness is honored before parallel capture. Fix the narrow
proven cause, then visually compare matching preview/render poses and long-text
wrapping. Author a versioned package successor if composition bytes change;
preserve the imported v1 package and render.

## Issue 10: Authored caption region violates the publish safe area by seven pixels

Status: Unsolved

Description:
The authored caption box starts at y=913 with height 120 in a 1080-pixel frame,
so its bottom is y=1033. The policy's 5% bottom inset permits a maximum bottom
of y=1026. The complete declared region is therefore outside the safe area,
regardless of whether individual glyphs happen to fit farther inside it.

Impact:
All 121 captions inherit a shared safe-area violation and publication is
blocked. This is a package authoring defect, not missing upstream preparation.

Evidence:
- `render-package/index.html`: `.caption` top 913 px and height 120 px.
- `render-package/manifest.json`: `qualityReview.captionRegions` declares the same normalized rectangle.
- Report 10: `caption-safe-area` failed, `violationCount: 121`.
- `src/quality/policy.ts` and `src/quality/structured-caption-quality-analyzer.ts` enforce complete normalized bounds inside 5% insets.

Solution proposal:
Move the entire caption rail upward or reduce its height while retaining
readable two-line captions and separation from visual content. Keep the
manifest-owned region and composition styling consistent. Check all cue text
bounds and the exact safe-area policy before sealing a successor. Preserve
caption text/timing unless separately regenerated through its approved upstream
workflow. Verify representative frames and a new application quality report;
do not suppress findings by falsely declaring smaller bounds.

## Issue 11: Narration caption formatting and publish assessment use incompatible reading-speed defaults

Status: Unsolved

Description:
The narration service defaults to a maximum of 24 characters/second, while the
publish quality policy allows only 20. Consequently, captions produced by the
normal upstream workflow can be accepted for rendering and then fail the
normal publication policy. This video's report flagged 47 cues; the measured
maximum was approximately 24.0137 characters/second.

Impact:
Users are sent back to revise captions generated under the application's own
different defaults. External package authoring is required to preserve supplied
caption bytes and cannot legitimately repair that upstream inconsistency by
editing the frozen source.

Evidence:
- `src/narration/narration-subtitle-service.ts`: `defaultCaptionFormatterOptions` near line 1256 sets `maxCharactersPerSecond: 24`.
- `src/quality/policy.ts`: `maxCaptionReadingSpeedCharactersPerSecond: 20`.
- `src/narration/caption-formatter.ts` formats using the injected threshold.
- Report 10 contains 47 cue-specific `caption-reading-speed-exceeded` findings, plus a failed aggregate reading-speed measurement.

Solution proposal:
Make narration formatting consume a publication-compatible readability setting
through an explicit shared policy/configuration boundary. Ensure formatting
actually satisfies the limit after rounding, duration clipping, and safe gaps;
return actionable unsatisfied-timing evidence when it cannot. Regenerate the
current captions through Narration & Subtitles, refresh the timeline/request,
and then author the successor package. Preserve the existing approved history.
Add formatter/service-to-quality integration tests with threshold-edge and
fast-speech cues using production defaults, including millisecond rounding.

## Issue 12: Rendered audio is too quiet, and a gain-only correction would violate peak limits

Status: Unsolved

Description:
The MP4's integrated loudness is −22.7 LUFS, below the policy's −18 to −14 range.
Its true peak is −3 dBTP. Simply adding enough uniform gain to reach even −18
LUFS would add roughly 4.7 dB and exceed the −1 dBTP peak ceiling. The supplied
narration was copied byte-for-byte as required; producer validation did not
check the final encoded output's loudness policy.

Impact:
The output is quieter than the required playback target, and publication is
blocked. A naive gain fix risks clipping or trading one quality failure for
another.

Evidence:
- Report 10: integrated loudness failed at −22.7 LUFS; true peak passed at −3 dBTP; required range −18 to −14 LUFS and peak ceiling −1 dBTP.
- Manifest audio tracks use `gainDb: 0`; composition audio elements use `data-volume: 1`.
- Supplied narration WAV byte identities match the frozen package and render-attempt evidence.
- Relevant integration: `src/render/production-render-runtime.ts`, `src/render/production-render-tool-adapters.ts`, and the HyperFrames/FFmpeg audio mix path.

Solution proposal:
Investigate controlled mastering at the application-owned render/mix boundary:
measure the combined narration, apply loudness normalization with appropriate
dynamic-range/peak control, and verify the final AAC output. Keep frozen approved
source WAV files unchanged. Make the mastering policy explicit and reproducible
in render settings/runtime configuration; if upstream audio is regenerated
instead, require a refreshed package request. Test loudness and true peak
together, timing continuity across six segments, and final encoded duration.
Do not report this as solved by adding a constant gain alone.

## Issue 13: Authored motion is detected as an excessive frozen span

Status: Unsolved

Description:
The package uses small diagram drift, a slowly rotating circular background,
and a thin progress line. Those motions can be too small or visually invariant
to register as meaningful frame change. Final-output analysis found an
unexpected frozen span of approximately 3.03333 seconds, exceeding the current
1.5-second policy. The exact interval and perceptual cause have not yet been
isolated; this finding does not establish an encoder stall.

Impact:
Publication is blocked, and the largely static visual treatment may not sustain
attention over a five-minute narration despite technically seek-safe motion.

Evidence:
- Report 10: `frozen-span` failed, measured 3.03333 s versus maximum 1.5 s.
- Package `composition/timeline.js`: initial diagram settle, small horizontal drift, background ring rotation, and progress animation.
- Producer `inspect` passed layout and in-frame assertions; it did not establish compliance with FFmpeg's final-output frozen-span detector.
- Relevant analyzer: `src/quality/production-media-quality-analyzer.ts`; recorded policy: `src/quality/policy.ts`.

Solution proposal:
Locate the detected interval from FFmpeg analyzer evidence or a read-only rerun
of its detector on the existing MP4. Compare the interval with the authored
timeline to distinguish intentional holds, insufficient visible motion, and
actual rendering stalls. Under the existing policy, strengthen meaningful
scene-specific motion, such as journey progression or connected-node emphasis,
while preserving approved editorial content and canonical scene timing. A
rotation of a perfectly circular ring is not reliable liveness evidence. Use
focused motion proof and a short application sample render, then reassess the
successor output. Any decision to exempt intentional holds or relax the policy
requires a separate product decision.
