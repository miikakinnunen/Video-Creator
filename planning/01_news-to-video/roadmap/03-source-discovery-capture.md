---
id: 03-source-discovery-capture
type: agent
blocked-by: [01-project-workspace-manifest, 02-provider-configuration]
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 03: Source Discovery Capture

## What to Build

Build the source discovery and capture path for a project: topic/query search, manual URL intake, provider selection, page fetching, readable text extraction, screenshots where practical, source metadata, issue states, retries, removals, manual pasted-text fallback, screenshot fallback, and continue-without-source decisions.

This slice should preserve successful sources when others fail and expose enough project-linked API or scriptable behavior for the source list to be created, inspected, retried, and updated end-to-end.

## Acceptance Criteria

- [ ] A project can gather candidate sources from a topic/query using the selected discovery provider.
- [ ] Manual URLs can be added to a project source list.
- [ ] Source capture stores readable extracted text, screenshots where possible, metadata, and attribution references.
- [ ] Failed or partial sources become issue states/cards with actionable recovery options.
- [ ] Retrying, removing, pasting text, uploading or attaching a screenshot fallback, and continuing without a failed source are represented in source state.
- [ ] Successful sources remain preserved when other sources fail.
- [ ] Duplicate, low-quality, paywalled, or blocked sources can be marked clearly.
- [ ] Source readiness/approval state can be read by later AI handoff and artifact slices.

## Module Design Notes

Build or modify `Source Discovery & Capture`.

Public interface should expose source search, source add, source fetch/capture, source retry, source removal, source issue updates, source metadata reads, and source approval/readiness state. Callers should see source records with status, extracted content references, screenshot references, and issue details rather than raw scraping internals.

Use `Provider Configuration` for provider selection and validation.

## Testing Approach

**Tier:** tdd

Drive tests around provider selection, manual URL intake, successful source capture, failed/partial issue states, retries, removals, pasted text fallback, screenshot fallback, duplicate/blocked/paywalled marking, and continuing without a failed source.

## User Stories Covered

US-5, US-6, US-7, US-8, US-11, US-12, US-13, US-14, US-15, US-58

## Blocked By

[01-project-workspace-manifest, 02-provider-configuration]

## Out of Scope for This Slice

Do not build the full frontend issue-card UI, asset rights registry beyond source metadata, AI research brief generation, approval gates, narration, subtitles, or rendering.
