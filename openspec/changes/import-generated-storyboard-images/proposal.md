## Why

Codex can plan a visual for a specific scene while drafting the storyboard. Today the editorial import carries that intent, but the operator still has to find, upload, and assign each image before it can appear in the video.

## What Changes

- Add **Import generated results** to the editorial workflow. The app reads the generated artifact set and its versioned image manifest from the current project, validates the referenced files, and stages images for storyboard review.
- Show each proposed image in **Storyboard → Scene images** before approval. Apply the reviewed images automatically after current storyboard approval, using the existing image attachment service and any required explicit visual reconciliation.
- Preserve pasted JSON import, manual upload and replacement, and Fit/Fill. Surface failed or stale candidates with scene-specific recovery.
- Publish the app-side contract for the separately maintained `video-script-with-images` skill. It asks which proposed images to generate and delivers files already mapped to storyboard scenes. The original `video-script` remains available for editorial-only output.

## Capabilities

### New Capabilities

- `generated-editorial-media-import` supports versioned project-local editorial and image delivery, pending preview evidence, and approval-bound image attachment.

### Modified Capabilities

- `local-frontend-backend-shell` adds generated-result import, review, automatic attachment and recovery to the existing editorial UI and default backend.

## Impact

- Affected surfaces include editorial import orchestration, default backend and client contracts, storyboard review, scene-image state, and workflow refresh.
- Reuses schema-3 `supplied-image`, existing approval authority, static image decoding, coordinated asset and visual-ledger activation, and the current render-package image contract.
- Codex runs externally. The app imports finished files and needs no image provider, credential, or generation runtime. The image-enabled skill is maintained separately from this repository change.
