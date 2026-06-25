---
id: 06-research-script-storyboard-artifacts
type: agent
blocked-by: [01-project-workspace-manifest, 03-source-discovery-capture, 05-agent-skill-handoff]
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 06: Research Script Storyboard Artifacts

## What to Build

Build the artifact model for the required AI outputs: `research_brief`, `script`, `storyboard`, and `source_claims_map`. This slice should validate artifacts, version/hash them, support editable fields, persist inline edits, map important claims back to sources, and determine readiness for later approval and render stages.

The exact schemas may evolve, but they must preserve source traceability, reviewability, frontend validation, and downstream invalidation triggers.

## Acceptance Criteria

- [ ] The system validates the minimum AI artifact set: `research_brief`, `script`, `storyboard`, and `source_claims_map`.
- [ ] Artifacts have stable version/hash metadata that changes after meaningful edits.
- [ ] Important script claims can be mapped back to source records.
- [ ] Inline edits to summaries, scripts, and storyboard fields persist without corrupting artifact structure.
- [ ] Artifact validation rejects malformed, missing, or unsupported outputs while preserving prior valid versions through the handoff layer.
- [ ] Script artifacts can represent neutral factual explainer structure: hook, context, timeline, why-it-matters, competing interpretations where relevant, and grounded conclusion.
- [ ] Unsupported claims, hype, sensational phrasing, political dunking, and fake certainty can be flagged for review.
- [ ] Artifact changes can trigger downstream stale-stage markers.

## Module Design Notes

Build or modify `Research/Script/Storyboard Artifact Model`.

Public interface should expose artifact load/save, schema validation, version/hash generation, editable fields, claim-source lookups, and artifact-to-stage readiness checks.

Coordinate with `Agent Skill Handoff` for imports and previous-valid preservation, and with `Project Workspace & Manifest` for artifact registration and stale-stage updates.

## Testing Approach

**Tier:** tdd

Drive tests around required artifact validation, artifact version/hash changes after edits, claim-to-source lookup, source claims map validation, inline edit persistence, malformed imports, stage readiness checks, and downstream invalidation triggers.

## User Stories Covered

US-20, US-21, US-23, US-25, US-28, US-34, US-36, US-37, US-38, US-39, US-40

## Blocked By

[01-project-workspace-manifest, 03-source-discovery-capture, 05-agent-skill-handoff]

## Out of Scope for This Slice

Do not build the actual AI skill prompts, full frontend editing surface, approval gate UI, narration generation, subtitle generation, storyboard rendering, or final video output.
