## Why

The product can now render an approved immutable package and preserve durable technical outputs, but operators still have to create/import the package through scriptable commands and cannot tell whether a technically valid MP4 is ready for human review or publication. Issue 14 closes that final production gap with an explicit package workflow, reproducible quality evidence, and honest candidate classifications.

## What Changes

- Surface render-package request creation, external-skill handoff instructions, import validation, rerun recovery, package preview, and exact package approval in the local backend and React Render workflow without launching an AI agent from the application.
- Introduce a versioned quality-assessment contract that evaluates a successful technical render with machine checks for stream properties, duration, resolution/FPS, black or frozen spans, caption safe-area and reading-speed limits, and narration loudness/peak limits.
- Persist a review report bound to exact render-attempt, output, package, upstream-input, tool-version, warning, attribution, and representative-frame identities so evidence remains auditable across restarts.
- Define monotonic `technical render`, `review candidate`, and `publish candidate` classifications: technical integrity remains renderer-owned, automated quality gates produce a review candidate, and an explicit human decision over current evidence is required for publication readiness.
- Add a dedicated deterministic 20–30 second Path of Exile representative-sample project covering kinetic typography, a generated diagram/timeline, and approved frozen media, with a repeatable local command and frontend path for producing and reviewing the sample MP4 and frames without replacing the existing full-length Path of Exile project's canonical timeline.
- Keep optional music/SFX outside the required acceptance path until narration intelligibility and deterministic timing pass; creative package authoring remains owned by the repo-versioned `video-render-package` Codex skill.

## Capabilities

### New Capabilities

- `publish-candidate-quality`: Defines automated audiovisual/editorial quality assessment, immutable review evidence, representative sample rendering, human review, and candidate classification.

### Modified Capabilities

- `local-frontend-backend-shell`: Adds typed render-package workflow and quality-review routes/read models plus operator controls for request, import/rerun, preview, approval, sample rendering, evidence review, and publish decisions.
- `render-package-lifecycle`: Adds structured quality-review declarations for caption placement and representative scene/frame evidence while preserving legacy packages for technical rendering with explicit quality-regeneration guidance.
- `storyboard-renderer-output`: Clarifies successful renderer promotion as technical-render integrity and exposes stable output identity/evidence for downstream quality assessment without overstating publication readiness.

## Impact

- Affects render-package/handoff and approval orchestration in the backend, shared shell contracts and clients, the React Render/Outputs workflow, and renderer output discovery metadata.
- Adds a project-local quality-report/review persistence boundary, FFmpeg/FFprobe-based analysis adapters, deterministic representative-frame extraction, a root scriptable quality/sample command, and focused unit/integration/browser tests.
- Adds an opt-in real representative sample fixture and generated evidence under the sample project while keeping normal automated tests deterministic through injected analyzers and fixtures.
- Reuses the existing repository-pinned HyperFrames runtime, FFmpeg/FFprobe setup, immutable package lifecycle, approval workflow, durable attempts, asset attribution, and scriptable handoff boundaries; no new hosted service or credential is required.
