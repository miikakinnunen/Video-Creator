# Quality assessment proposal map — 2026-10-13

Source: [quality assessment issue handoff](2026-10-13-quality-assessment-issues.md).
All 13 issues remain unsolved; this pass creates implementation plans only.
At the operator's request, the audio mastering and visual repair proposals
were removed. Original Issues 9, 10, 12 and 13 remain documented but are
outside this batch; their ledger obligations were undone.
No application code, production package, output, report, baseline or approval
was changed. Earlier solved issue history remains intact.

| Suggested order | Change | Issues | Phases | Tasks | Local obligations |
|---|---|---|---|---|---|
| 1 | [repair-quality-assessment-tracking](../../openspec/changes/archive/2026-10-14-repair-quality-assessment-tracking/proposal.md) | 1, 2, 3 | 2 | 9 | PIL-22 |
| 2 | [surface-actionable-quality-review](../../openspec/changes/archive/2026-10-14-surface-actionable-quality-review/proposal.md) | 4, 5, 6, 7 | 2 | 11 | PIL-30 |
| 3 | [align-caption-quality-contracts](../../openspec/changes/align-caption-quality-contracts/proposal.md) | 8, 11 | 2 | 10 | PIL-31 |

Every change contains `proposal.md`, `design.md`, capability delta specs and
`tasks.md` with a phase plan and integration closure ledger. Each remaining
proposal separates core contracts from operator or production integration
proof in two phases. Total: 30 implementation tasks.

## Sequencing and interface ownership

This is an intentional batch of proposals, not a claim that sibling interfaces
have shipped. There are no formal `blocked-by` declarations on unarchived
changes. Designs consume current synced capability contracts. The existing
completed `repair-render-package-input-preparation` change is left untouched
and is not treated as an archived dependency.

The order above makes assessment tracking and quality guidance usable before
repairing caption contracts. Caption-contract verification covers readability,
global timestamps and refreshed caption/timeline/request identities. It does
not require audio mastering or visual repairs and does not claim a complete
publication pass for the existing video.

The tracking change modifies the existing shell requirement
`Operator can assess and review candidate quality`; the presentation change
modifies `Workspace guides the current production step` and adds specific
report/recovery/frame requirements. This avoids two proposals replacing the
same requirement from stale copies. Re-read synced specs at apply time as usual.

## Constraints retained

- Assessment, representative-frame baseline and review decisions stay in Render;
  Review & Publish consumes deliverables and links back to outstanding gates.
- Existing policy stays fixed: 20 characters/second, normalized 5% caption
  insets, maximum 1.5-second unexpected frozen span, −18..−14 LUFS and
  maximum −1 dBTP true peak. Removing remediation proposals does not remove
  the existing video's findings or publication blockers.
- Existing imported package v1, approved source WAVs, historical captions,
  outputs and reports remain immutable. Caption regeneration uses its upstream
  workflow; a producer cannot patch supplied caption bytes.
- Unsatisfiable caption timing is an explicit
  unresolved blocker, not authorization to weaken policy or alter editorial
  content.
- Baseline acceptance and publication acceptance remain explicit operator
  decisions; publication acceptance does not upload to an external platform.

## Ledger and validation

[Active ledger](../integration-ledger.md) contains the complete index:
3 Open, 1 Deferred, 27 Closed, 0 In progress and 0 Not applicable.
[Archive](../integration-ledger-closed.md) retains closed evidence. PIL-22 was
reopened with its original verification history preserved because Issues 1–3
contradict the earlier frontend closure. PIL-30 and PIL-31 are new Open
records; there are three local obligations across the three proposals.
Ledger entries for the removed proposals and combined verification were undone,
and the caption proposal's combined-verification references removed.

Dependency-surface review found no newly ownerless capability. Existing core
editorial handoff automation remains Deferred under PIL-6 with its established
owner. Existing routes and operations remain available. No new credential,
provider, port, binary or hosted dependency is proposed by the remaining batch.

All three remaining changes passed strict OpenSpec validation at proposal
time. Phase/task counts, local-to-project ledger references and artifact
readiness were checked. Implementation/media/browser proofs listed in the
tasks and ledgers have not yet run.

Start with `/opsx:apply repair-quality-assessment-tracking`, or ask for that
change to be implemented.
