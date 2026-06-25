---
id: 05-agent-skill-handoff
type: agent
blocked-by: [01-project-workspace-manifest, 03-source-discovery-capture]
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 05: Agent Skill Handoff

## What to Build

Build the file-contract layer between the local app and Codex/Claude skills. This slice should create per-task request/status/result files, declare expected inputs and outputs, import skill results, validate basic structure, preserve previous valid versions, and generate rerun/reimport/manual-edit recovery instructions.

The frontend or backend should be able to create a task request for AI work and later import a structured JSON result plus Markdown companion artifacts without parsing arbitrary skill directories directly.

## Acceptance Criteria

- [ ] Task request files can be created with expected inputs, expected outputs, timestamps, and project artifact references.
- [ ] Per-task status/result files can be read independently.
- [ ] Skill outputs can include structured JSON plus Markdown companions.
- [ ] Missing output, invalid JSON, unsupported output, and schema validation errors produce clear validation states.
- [ ] Previous valid imported artifacts are preserved when a new import fails.
- [ ] Rerun instructions identify which skill should be run and what output is expected.
- [ ] Reimport, retry/rerun, manual edit, and continue-with-warning recovery choices are represented.
- [ ] The handoff contract is stable enough for research brief, script, storyboard, and source-claims-map tasks.

## Module Design Notes

Build or modify `Agent Skill Handoff`.

Public interface should expose task request creation, task status reads, result import, output validation, reimport, rerun-instruction generation, and recovery choices. Callers should not need to parse arbitrary skill directories directly.

## Testing Approach

**Tier:** tdd

Drive tests around request file creation, expected input/output declarations, status/result import, missing output handling, invalid JSON handling, schema validation errors, previous-valid-version preservation, and rerun/reimport/manual-edit recovery states.

## User Stories Covered

US-20, US-21, US-22, US-23, US-24, US-25, US-26, US-27, US-28, US-58, US-63

## Blocked By

[01-project-workspace-manifest, 03-source-discovery-capture]

## Out of Scope for This Slice

Do not implement the actual Codex/Claude skills, full artifact schemas, inline artifact editing UI, approval gates, narration, rendering, or hidden in-app runtime API access to Codex/Claude subscriptions.
