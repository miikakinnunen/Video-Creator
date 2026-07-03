## Why

Approved storyboard, narration, subtitle, and asset artifacts currently stop short of producing a local publish-candidate video. Operators need a safe render stage that validates inputs, preserves failed-attempt evidence, and keeps previous successful outputs discoverable while rendering new attempts.

## What Changes

- Add storyboard/timeline validation before render preparation.
- Add render preflight checks for required assets, timing, narration/subtitles, rights-sensitive media warnings, disk space, FFmpeg/FFprobe availability, HyperFrames CLI availability, and HyperFrames browser/Chrome availability.
- Generate a deterministic project-local HyperFrames composition workspace from approved storyboard content, including title cards, chapter or segment cards, source screenshots or approved clips, generated simple visuals, lower-third source labels, burned-in subtitles, and an outro or summary card.
- Render locally through the HyperFrames CLI, which uses FFmpeg for encoding, into temporary outputs before promotion to final publish-candidate artifacts.
- Preserve render logs and failed temporary outputs without overwriting the previous successful render.
- Register successful video, `.srt`, and `.vtt` outputs in the project manifest and expose output discovery for prior successful renders.
- Replace Render and Outputs placeholder behavior with backend-backed preflight, render status, logs, and discovered output state.

## Capabilities

### New Capabilities

- `storyboard-renderer-output`: Validates render-ready storyboard/timeline inputs, runs render preflight, generates deterministic HyperFrames composition workspaces, executes HyperFrames CLI local renders, preserves logs and previous successful outputs, and registers discoverable render artifacts.

### Modified Capabilities

- `local-frontend-backend-shell`: Render and Outputs tabs move from placeholder readiness states to backend-backed preflight, render status, log, and output discovery states.

## Impact

- Affected code: renderer domain/service modules, project manifest artifact registration, backend render/output routes, and Render/Outputs frontend tabs.
- Affected tests: focused TDD coverage for timeline validation, preflight issue classification, rights warning propagation, temporary output promotion, failure log preservation, previous-render discovery, output artifact registration, backend routes, and frontend state rendering.
- Dependencies: HyperFrames CLI for composition preview/render orchestration, HyperFrames-managed browser/Chrome availability for frame capture, and FFmpeg/FFprobe for local video encoding and output inspection; all must be detected by preflight before render execution. HyperFrames agent skills are useful implementation guidance but are not part of the product runtime flow.
