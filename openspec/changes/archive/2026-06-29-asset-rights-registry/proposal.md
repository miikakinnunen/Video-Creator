## Why

Captured and generated media need to remain inspectable before they reach frontend review or rendering. This change adds a local asset and rights registry so later stages can see attribution, rights notes, approval state, clip limits, and non-blocking render-readiness warnings without treating the system as a legal decision maker.

## What Changes

- Add a project-local registry for screenshots, uploaded assets, source-page captures, generated simple visuals, stock/open-license media, user-provided clips, and official-source clips.
- Track asset type, local references, source or attribution metadata, rights status, rights notes, clip length, approval status, and update timestamps.
- Treat official-source clips as rights-sensitive unless clearly licensed, user-provided, or manually approved as fair-use candidates.
- Expose usage checks that distinguish blocking missing assets from non-blocking rights warnings.
- Provide a stable scriptable interface for registration, metadata updates, attribution reads, rights updates, and render-readiness warning reads.
- Avoid automatic copyright or legal judgments; the registry only records supplied metadata, policy-sensitive states, and warnings.

## Capabilities

### New Capabilities
- `asset-rights-registry`: Defines project-local asset registration, rights metadata, attribution reads, approval state, usage checks, and render-readiness warnings.

### Modified Capabilities
- None.

## Impact

- Adds a new asset registry domain module and public exports under `src/`.
- Adds project-local registry persistence, likely under an `assets/` workspace path, with manifest registration for the registry artifact.
- Adds scriptable entrypoint coverage comparable to the source command so tests and later UI/renderer callers can exercise registry operations without a browser UI.
- Adds Vitest coverage for asset registration, rights metadata updates, official-source sensitivity, manual approvals, attribution persistence, warning propagation, and usage checks.
