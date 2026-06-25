---
id: 07-approval-workflow
type: agent
blocked-by: [01-project-workspace-manifest, 06-research-script-storyboard-artifacts]
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 07: Approval Workflow

## What to Build

Build explicit approval gates for research brief/source summary, script, and storyboard/video plan. Approvals must be tied to artifact versions/hashes, include approver, timestamp, notes, and downstream invalidation behavior, and determine whether later stages are unlocked or stale.

This slice should make approval state inspectable from outside the module and should never infer approval merely from file existence.

## Acceptance Criteria

- [ ] Research brief/source summary approval can be created and read.
- [ ] Script approval can be created and read only for a specific artifact version/hash.
- [ ] Storyboard/video plan approval can be created and read only for a specific artifact version/hash.
- [ ] Edits that change artifact hashes make related approvals stale.
- [ ] Downstream stages are marked stale or locked when upstream approvals become invalid.
- [ ] Approval records include stage, artifact version/hash, approver, approvedAt, optional notes, and invalidatesDownstream.
- [ ] Stage unlock decisions can be queried by later frontend, narration, and renderer callers.
- [ ] Request-regenerate flows can invalidate or supersede prior approval state where appropriate.

## Module Design Notes

Build or modify `Approval Workflow`.

Public interface should expose approval creation, approval reads, approval invalidation, stage unlock decisions, and stale-approval warnings.

Use the PRD approval record shape:

```ts
type ApprovalRecord = {
  stage: "research_brief" | "script" | "storyboard";
  artifactVersion: string;
  artifactHash: string;
  approver: string;
  approvedAt: string;
  notes?: string;
  invalidatesDownstream: boolean;
};
```

## Testing Approach

**Tier:** tdd

Drive tests around approval creation, approvals tied to artifact versions/hashes, stale approval detection after edits, downstream invalidation, request-regenerate effects, and stage unlock decisions.

## User Stories Covered

US-29, US-30, US-31, US-32, US-33, US-35

## Blocked By

[01-project-workspace-manifest, 06-research-script-storyboard-artifacts]

## Out of Scope for This Slice

Do not build the full frontend review UI, AI regeneration implementation, narration generation, render preflight, or rich collaborative comments/change tracking.
