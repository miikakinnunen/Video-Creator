---
id: 04-asset-rights-registry
type: agent
blocked-by: [01-project-workspace-manifest, 03-source-discovery-capture]
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 04: Asset Rights Registry

## What to Build

Build the asset and rights registry for screenshots, uploaded assets, source-page captures, generated simple visuals, stock/open-license media, user-provided clips, and official-source clips. This slice should track attribution, rights notes, clip length, approval status, and render-readiness warnings without making legal judgments.

The registry should make rights-unclear media visible to later frontend and renderer work and provide a minimal path to register, update, inspect, and check assets.

## Acceptance Criteria

- [ ] Screenshots, uploaded assets, source captures, generated visuals, stock/open-license media, user-provided clips, and official-source clips can be registered.
- [ ] Asset metadata includes source/attribution references where applicable.
- [ ] Rights notes, rights status, clip length, and approval status can be stored and updated.
- [ ] Official-source clips are treated as rights-sensitive unless clearly licensed, user-provided, or manually approved as fair-use candidates.
- [ ] Rights-unclear assets produce render-readiness warnings.
- [ ] Usage checks can distinguish blocking missing assets from non-blocking rights warnings.
- [ ] Later renderer/frontend callers can read asset attribution and warnings through a stable interface.

## Module Design Notes

Build or modify `Asset & Rights Registry`.

Public interface should expose asset registration, asset metadata updates, rights-status updates, attribution reads, usage checks, and render-readiness warnings. It should make rights-unclear media visible without pretending to provide legal judgment.

## Testing Approach

**Tier:** tdd

Drive tests around asset registration, attribution persistence, rights metadata updates, official-source clip sensitivity, manual approval state, rights-warning propagation, and usage checks for render readiness.

## User Stories Covered

US-9, US-15, US-16, US-17, US-18, US-19

## Blocked By

[01-project-workspace-manifest, 03-source-discovery-capture]

## Out of Scope for This Slice

Do not implement automatic legal/copyright judgment, full asset upload UI, generated charts/timelines/maps, HyperFrames composition, FFmpeg rendering, or final render blocking behavior beyond registry warnings.
