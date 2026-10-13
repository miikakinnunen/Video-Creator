## Context

Issues 4–7 describe usable backend evidence rendered without measurement values, thresholds, recovery metadata, or frame context. `productionCards`, stage guidance, and ProjectHealth only account for technical success. The operator explicitly keeps assessment and approvals in Render, with Review & Publish consuming outputs. Existing reports provide the data; the production facade owns identity revalidation.

## Goals / Non-Goals

**Goals:** make failed checks, current corrective work, exact recovery scope, and baseline meaning clear.
**Non-Goals:** moving controls, weakening publish gates, launching external AI, automatic approvals, or replacing the whole visual design.

## Decisions

1. Derive a typed presentation model from the current report, effective policy, assessment, decision, and output identities. Count failed checks by unique check ID, not repeated findings; show unavailable checks separately. Group findings by check/code/severity/recovery and retain expandable finding IDs, cue/scene IDs, individual messages and diagnostics. Display measured values, units, and effective thresholds using check-specific formatters with a generic fallback. Summarization alone would lose evidence.
2. Extend canonical backend projection to distinguish technical-render completion from pending analysis, failed quality, stale evidence, human-review work, and accepted delivery. Present one primary next action: assess, track/resume, correct findings, review, or download. Health counts affected workflow work consistently without counting 121 copies of one placement defect. Partial quality reads mean unknown/unavailable, never zero attention. Review & Publish links to the Render section owning the outstanding gate.
3. Add a typed recovery-guidance read to the production facade and shell route/client boundary, reusing current evidence and package-rerun guidance. Input binds project, selected task, package version/hash, output/attempt, report/hash and policy; return a sanitized copyable correction brief with affected scenes/cues, measurements and constraints. It is guidance, not a mutation. Reject stale evidence or a selected task unrelated to the assessed package; do not silently switch handoffs. When captions change, use explicit upstream regeneration then a newly prepared request. Missing report/task resources preserve other readable content with an actionable disabled recovery explanation.
4. Map package, caption-timing, exact-rerender and warning recovery values explicitly. Show the production sequence and retain raw diagnostics. Explain that audio correction may need the application mastering workflow rather than promising arbitrary package edits; unresolved/unknown recovery values use a readable manual explanation. Existing generic rerun guidance alone lacks report/output scope.
5. Frame cards show scene, semantic role, timestamp, dimensions, and changed/missing/added comparison. Seek/open uses the identity-based media route for the displayed output. Baseline acceptance records reviewed frames; publish acceptance is separate. Submit exact existing hashes; no automatic successor baseline acceptance.

## Risks / Trade-offs

- Grouping can hide differing causes → compound group keys, affected-ID counts, expandable exact rows, and aggregate-vs-cue distinction.
- Quality reads may increase dashboard cost → reuse aggregate state, preserve partial availability and avoid separate per-finding reads.
- Correction brief can become stale after navigation → backend identity guard plus frontend selection generation.

## Migration Plan

Additive guidance DTO/route and derived UI models; no immutable report rewrites. Update existing production-workflow documentation and narrow/desktop browser coverage. Keep accepted design tokens and stage split. The tracking proposal owns the existing `Operator can assess and review candidate quality` delta; this proposal modifies `Workspace guides the current production step` and adds specific presentation/recovery concerns to avoid archive collisions.

## Integration and dependency audits

Consumes synced quality operations (assessment, current/historical reports, frames, baseline, review), production aggregate reads, package task selection/rerun guidance, and identity-based media reads. All remain reachable; this change adds guidance, not a replacement API. Core editorial handoff automation remains explicitly Deferred under PIL-6 and is unrelated to package correction guidance. No declared blocking change or new external dependency. PIL-30 owns projection/facade/client/UI closure; PIL-22 tracking is separately owned by `repair-quality-assessment-tracking`.

## Open Questions

No blocking product decision. Unknown recovery codes must remain readable and manual rather than guessed.

