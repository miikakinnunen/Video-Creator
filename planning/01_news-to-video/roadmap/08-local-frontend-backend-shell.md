---
id: 08-local-frontend-backend-shell
type: agent
blocked-by: [01-project-workspace-manifest, 02-provider-configuration, 03-source-discovery-capture, 04-asset-rights-registry, 05-agent-skill-handoff, 06-research-script-storyboard-artifacts, 07-approval-workflow]
testing: smoke
prd-source: planning/01_news-to-video/prd.md
---

# Slice 08: Local Frontend Backend Shell

## What to Build

Build the local Vite + React + TypeScript browser app and Fastify + TypeScript orchestration backend shell around the implemented project, provider, source, asset, handoff, artifact, and approval modules. The user-facing surface should include a project browser, project dashboard, and stage tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.

This slice should make the normal operator workflow visible and usable enough to create/open projects, review source issues, import/edit artifacts, approve/request regeneration, detect external changes, and show guided recovery states. Narration, subtitles, rendering, and output tabs can show readiness placeholders backed by existing state until later slices implement those pipelines.

## Acceptance Criteria

- [ ] A local Fastify backend exposes typed routes for project management, provider reads, source operations, asset reads/uploads, artifact import/edit, approval actions, and recovery state.
- [ ] A Vite/React frontend opens to a project browser rather than a marketing page.
- [ ] Projects can be created, selected, reopened, and resumed at the last valid stage.
- [ ] Stage tabs exist for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.
- [ ] Source issue cards expose retry, remove, paste text, upload screenshot, and continue-with-warning choices backed by source state.
- [ ] Inline artifact editing and stage notes persist through the artifact model.
- [ ] Approval and request-regenerate controls use the approval workflow and handoff contract.
- [ ] External file changes and corrupted metadata states surface guided recovery choices.
- [ ] Frontend smoke/workflow tests cover project switching, source issue cards, provider selection, inline artifact editing, approval state, artifact import validation, and recovery display.

## Module Design Notes

Build or modify `Local Frontend` and `Local Orchestration Backend`.

Frontend public interface is user-facing: screens and interactions for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs. It should talk to backend APIs and shared schemas rather than directly mutating arbitrary project files.

Backend public interface should provide stable local HTTP APIs for project management, source operations, asset upload, artifact import/edit, approval actions, narration/subtitle jobs, render preflight, render execution, and output discovery. This slice may stub later narration/render routes while preserving route shape.

## Testing Approach

**Tier:** smoke

Most core behavior should already be covered by module TDD. Add focused route and frontend workflow smoke tests for project switching, source issue cards, provider selection, inline artifact editing, approval state, artifact import validation, and recovery display.

## User Stories Covered

US-1, US-3, US-4, US-10, US-12, US-28, US-34, US-35, US-58, US-59, US-60, US-61

## Blocked By

[01-project-workspace-manifest, 02-provider-configuration, 03-source-discovery-capture, 04-asset-rights-registry, 05-agent-skill-handoff, 06-research-script-storyboard-artifacts, 07-approval-workflow]

## Out of Scope for This Slice

Do not implement actual TTS generation, subtitle timing/export, HyperFrames rendering, FFmpeg execution, full output preservation, public upload, thumbnail generation, analytics, or advanced timeline editing.
