---
id: 09-narration-subtitle-pipeline
type: agent
blocked-by: [01-project-workspace-manifest, 02-provider-configuration, 06-research-script-storyboard-artifacts, 07-approval-workflow, 08-local-frontend-backend-shell]
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 09: Narration Subtitle Pipeline

## What to Build

Build segment-level narration and subtitle generation from an approved script. This slice should support a pluggable TTS provider interface with a free/local default path, segment preview metadata, per-segment regeneration, subtitle timing generation, `.srt` and `.vtt` exports, burned-in subtitle readiness, and blocking rules for missing required audio or timing.

The frontend/backend shell should be wired so the operator can generate, preview, regenerate, and inspect narration/subtitle readiness by segment.

## Acceptance Criteria

- [ ] Narration generation requires an approved current script.
- [ ] Script segments can be generated independently through the selected TTS provider.
- [ ] The provider interface supports a free/local default and future paid/high-quality providers.
- [ ] Segment preview metadata can be read by the frontend.
- [ ] A single segment can be regenerated without regenerating all narration.
- [ ] Subtitle timing is generated from narration timing.
- [ ] `.srt` and `.vtt` subtitle exports are written and registered as project artifacts.
- [ ] Burned-in subtitle readiness can be queried by the renderer.
- [ ] Final render is blocked only when required narration or subtitle timing is missing.
- [ ] Provider errors and missing configuration produce guided recovery messages.

## Module Design Notes

Build or modify `Narration & Subtitle Pipeline`.

Public interface should expose provider configuration, segment generation, segment preview metadata, regeneration, subtitle generation, subtitle export, readiness validation, and narration/subtitle warnings.

Wire through `Local Orchestration Backend` routes and frontend stage controls from the shell slice.

## Testing Approach

**Tier:** tdd

Drive tests around segment generation state, provider configuration errors, segment preview metadata, per-segment regeneration, missing audio/timing blocking rules, subtitle timing output, `.srt`/`.vtt` export, and readiness validation.

## User Stories Covered

US-41, US-42, US-43, US-44, US-45, US-46, US-47, US-48, US-49

## Blocked By

[01-project-workspace-manifest, 02-provider-configuration, 06-research-script-storyboard-artifacts, 07-approval-workflow, 08-local-frontend-backend-shell]

## Out of Scope for This Slice

Do not implement AI voice cloning, required paid voice services, final HyperFrames composition, FFmpeg rendering, visual regression checks, direct publishing, or advanced audio editing.
