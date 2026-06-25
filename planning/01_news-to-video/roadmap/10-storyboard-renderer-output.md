---
id: 10-storyboard-renderer-output
type: agent
blocked-by: [01-project-workspace-manifest, 04-asset-rights-registry, 06-research-script-storyboard-artifacts, 07-approval-workflow, 08-local-frontend-backend-shell, 09-narration-subtitle-pipeline]
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 10: Storyboard Renderer Output

## What to Build

Build the storyboard/timeline JSON validation, HyperFrames template composition, FFmpeg-backed local rendering, render preflight, temporary output handling, log preservation, previous successful render preservation, and output discovery. The renderer should compose intro title cards, chapter/segment cards, source screenshots or approved clips, generated simple charts/timelines/maps where useful, lower-third source labels, burned-in subtitles, and an outro/summary card.

This slice should produce a local publish-candidate video output from approved storyboard, approved script-derived narration/subtitles, and render-ready assets.

## Acceptance Criteria

- [ ] Storyboard/timeline JSON can be validated before rendering.
- [ ] Render preflight checks required assets, storyboard timing, narration/subtitle readiness, rights warnings, disk space, and FFmpeg/HyperFrames availability.
- [ ] Rights-unclear media is flagged before render without pretending to make legal judgments.
- [ ] Missing required narration or subtitle timing blocks render; non-critical warnings can allow continue-with-warning.
- [ ] HyperFrames is used for video composition and FFmpeg for local rendering.
- [ ] Renders are written to temporary outputs first.
- [ ] Failed renders preserve logs and do not overwrite the previous successful video.
- [ ] Previous successful renders remain discoverable after retries.
- [ ] Final outputs include the rendered video plus registered `.srt` and `.vtt` subtitle artifacts.
- [ ] The frontend Outputs and Render tabs can show preflight status, render status, logs, and discovered outputs.

## Module Design Notes

Build or modify `Storyboard Timeline & HyperFrames Renderer`.

Public interface should expose storyboard validation, timeline preparation, render preflight, render start/status, log retrieval, output registration, and previous-render preservation. Use HyperFrames by HeyGen for composition and FFmpeg for local rendering.

Coordinate with `Asset & Rights Registry`, `Narration & Subtitle Pipeline`, `Research/Script/Storyboard Artifact Model`, `Approval Workflow`, and the local frontend/backend shell.

## Testing Approach

**Tier:** tdd

Drive tests around storyboard validation, missing asset detection, rights-warning propagation, timing validation, disk/preflight failure reporting, temporary output handling, previous successful render preservation, log capture, output registration, and render-output existence/integrity checks.

## User Stories Covered

US-50, US-51, US-52, US-53, US-54, US-55, US-56, US-57, US-62, US-64

## Blocked By

[01-project-workspace-manifest, 04-asset-rights-registry, 06-research-script-storyboard-artifacts, 07-approval-workflow, 08-local-frontend-backend-shell, 09-narration-subtitle-pipeline]

## Out of Scope for This Slice

Do not build direct YouTube upload, thumbnail generation, analytics, advanced timeline editing, full legal/copyright judgment, paid provider dependencies, or public-upload automation.
