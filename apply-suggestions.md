# OpenSpec apply skill improvement notes

Prepared 2026-10-24 from the `add-natural-scene-pauses` apply session.

This proposal is limited to changes **1–4 from the shortlisted recommendations**:
compact startup/resume loading, triggered reference loading, staged environment-aware
verification, and less frequent polling. It does not propose changes to evidence
storage, ledger/handoff preservation, or approval protocols. The installed skill
has not been edited.

## Target and editing constraints

Authoritative source used in this session:
`/home/miika/project-skills/.claude/skills/openspec-apply-change/SKILL.md`.
References resolve from that directory; the shared schema used was
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Confirm the authoritative installation before editing copies or links.

Replace or remove existing instructions rather than append new procedures.
Prefer a shorter revised workflow. Introduce no new mandatory artifact or
approval step. Preserve public RED, honest task completion, real runtime/media
acceptance, integration ownership, immutable inputs/history, required gates,
material interface approvals, and disposable-workspace cleanup.

## General applicability requirement

These must be general workflow improvements, not special cases for this video
change, its branch, test counts, tools, or historical handoff. Session examples
below explain the motivation; they must not become conditions in the skill.

Preserve the existing distinction between fresh phased, fresh single-pass,
incomplete-phase resume, completed-phase resume and all-done audit runs. Apply
an optimization only when its prerequisite information exists and has been
verified. Missing history is not evidence that there are no obligations.

Fresh runs may save less context than resumes because there is no completed
history to avoid. That is acceptable: the objective is to eliminate redundant
work while retaining the information each mode needs, not achieve a percentage
reduction on every run. No change may weaken first-task orientation, interface
preparation, dependency discovery or required verification on a fresh change.

The user reported 325K context and about 60% of their five-hour allowance used.
No measured quota breakdown is available. Efficiency estimates below are
subjective expectations for similar sessions, not demonstrated savings.
They overlap, must not be added, and cannot be converted into quota savings.

## 1. Compact startup and resume loading

**Change:** Start with the current task, phase/branch, binding approvals, affected
public contracts, blocker/owner, exact checks/build/environment and proof links.
Read complete specs for affected or materially consumed capabilities. Load
historical phase inventories and supporting evidence selectively, when a current
claim or task actually depends on them. Use narrow caller/consumer searches.

**Applicability by run mode:**

- **Fresh phased or single-pass:** establish scope from the CLI and current
  artifacts, read the complete proposal and task/phase plan, complete affected
  capability and cross-cutting specs, and the design decisions/risks needed to
  explain the in-scope tasks. Inspect current integration obligations and declared
  dependencies even when this change has no completed tasks or handoff. Preserve
  existing plan/interface approvals. Do not assume a compact resume summary
  exists, or omit design constraints because no implementation has started.
- **Incomplete/completed-phase resume:** use the verified current handoff and
  linked contracts to select supporting context; cross-check relied-on claims
  and preserve existing resume checks, approvals and phase boundaries.
- **All-done audit:** preserve required whole-change context and final audit
  coverage. A compact handoff or fully checked task list cannot substitute for
  the prescribed final gate.

If task-to-capability mapping, relevant design boundaries or dependency scope
cannot be established, expand to the full CLI context rather than guess. Treat
an unexpectedly complex fresh task as a reason to load more context, not as a
reason to force it into the initial selection.

**Observed cost:** The resume's Required context pulled in complete design/spec
material and earlier package/render interface inventories for an immediate
wording-reconciliation task. Oversized reads were also truncated and reread.
Much of that material was relevant to the feature, but lower-value at that point.

**Safeguards:**

- Cross-check the handoff claims relied on against current code, task state and
  durable evidence; a compact summary is not proof by itself.
- Carry all still-binding constraints forward explicitly, with resolvable links.
  Preserve the existing evidence/history format and retention rules.
- Expand context when a claim is stale or contradictory, a scenario/proof cannot
  be located, a major interface changes, or cross-module impact is unclear.
- Inspect materially affected consumers and read their complete relevant specs
  before changing their contracts. Final whole-change audits remain broader.
- Do not impose arbitrary read/token caps that omit information needed for
  correctness. Split large reads into inspectable pieces instead.

**Validation:** An unchanged resume reuses approval and loads targeted context;
a stale handoff triggers expansion; a cross-module change discovers and preserves
its consumer constraints. A completed correction stays resolved while its parent
acceptance task remains honestly incomplete. A fresh run discovers its initial
contracts/dependencies without relying on nonexistent handoff evidence; an
all-done audit retains whole-change coverage.

**Estimated benefit:** 10–20% less total context in a similar session.
Risk: missing a binding constraint unless the expansion rules are followed.

## 2. Read references once, on their actual trigger

**Change:** Keep explicit triggers and read the applicable reference once per
session. Reuse it while current and understood. Remove duplicated instructions
across references by assigning each protocol one owner; keep necessary links.

This applies to fresh runs and resumes equally. A fresh session has no reference
read history: load every triggered startup/task protocol before depending on it.
A resume from another session must not treat that earlier session's read as a
current in-context read.

**Observed cost:** Resume, ledger, evidence and interface protocols required
substantial startup reading, with related requirements spread across documents.
The remedy is better loading/ownership, not ignoring those requirements.

**Safeguards:**

- Keep triggers explicit and discoverable so a required protocol is not missed.
- Reread when the source changes, a later task activates a previously unused
  protocol, or its application becomes uncertain.
- Preserve every requirement when removing duplication; update and check affected
  cross-references together so control flow remains consistent.
- Do not treat an earlier read as permission to skip a newly applicable gate.

**Validation:** A later persistence or closure task activates its required
reference; an updated reference is reread; overlapping references have consistent
instructions and resolve to one authoritative protocol.

**Estimated benefit:** 5–10% less total context, overlapping with change 1.
Risk: overlooking a trigger rather than a loss of verification coverage itself.

## 3. Staged, environment-aware verification

**Change:** Recover known execution constraints, the exact build command and
required checks before launching expensive verification. Use focused public and
affected-consumer checks during implementation; run broader suites at meaningful
boundaries and whenever shared-surface risk warrants them. Diagnose failures and
verify their correction before repeating a broad run.

On a fresh run, discover the repository's required checks and execution
prerequisites instead of assuming this session's commands, sandbox behavior or
worker count. Use available configuration and narrow capability checks when
uncertain. Retain existing rules for selecting the build check if none has yet
been established. A recorded constraint is reusable only while still applicable.

**Observed cost:** The agent started a full suite inside the sandbox despite the
handoff recording socket/subprocess restrictions. A later broad run exposed real
caption regressions and two media timeouts; focused corrections and serial
execution resolved them without raising timeouts. The initial environment error
was avoidable; the product regressions still required genuine verification.

**Safeguards:**

- Preserve all prescribed phase/final broad suites, builds, integration and
  dependency/configuration audits. Focused checks do not replace them.
- Changes to shared contracts require affected-consumer/integration checks;
  do not select tests solely because they exercise the edited function.
- Preserve actual startup, route/command/UI and media/project acceptance required
  by the task. Suite success cannot override a failing required runtime path.
- Obey sandbox and escalation requirements. Recorded environment knowledge does
  not authorize bypassing permissions or using unsafe workspaces.
- Distinguish assertion/product failures from invocation/infrastructure failures.
  Do not skip failing cases or silently relax thresholds or timeouts.
- Adjust concurrency only with evidence and an explanation; preserve limits and
  verify the affected cases. Do not overlap heavy runtime smokes with suites.
- Do not add a blanket prohibition on repeating broad checks: new changes,
  failures and unresolved shared-surface concerns can justify another run.

**Validation:** A known restriction avoids a redundant invalid attempt; a shared
change receives consumer coverage; a product failure is corrected honestly;
all task boxes checked plus a failing required real-project operation still
prevents completion. Documentation-only work receives proportionate checks.

**Estimated benefit:** 5–10% less overall effort in a similar session.
Risk: narrowing verification too far or delaying integration failures.

## 4. Less frequent polling of long checks

**Change:** Use longer interruptible waits between unchanged polls, typically
tens of seconds rather than repeated short polls. Keep logs in a known task-owned
location and inspect concise status/failure summaries. Prefer completion
notifications when available. Avoid repeated model turns that add no information.

Apply this to any suitable long-running check, in any project/run mode; it does
not depend on video tooling, prior completed sections or the presence of logs
from an earlier session. Select the wait strategy from the command's behavior.

**Observed cost:** The agent repeatedly polled long suites at short intervals,
with little new output. This was execution overhead, not additional assurance.

**Safeguards:**

- Stay responsive to user input and cancellation; use interruptible waits.
- Respect the host's progress-update frequency and maximum blocking-wait limits.
- Use shorter waits when an interactive command or urgent failure needs them.
- Capture final exit status and enough failure output to diagnose the result;
  do not infer success from elapsed time or an incomplete log tail.
- Preserve existing durable evidence requirements; logs alone are not proof.
- Test selection, coverage, acceptance criteria and timeouts remain unchanged.

**Validation:** A long check produces fewer empty polls, useful progress updates,
correct failure/completion detection and prompt handling of user interruption.
An interactive command still receives timely input.

**Estimated benefit:** 5–15% fewer tool/model turns in sessions with long checks.
This is not a claimed equivalent percentage reduction in total context or quota.
Risk is mainly delayed awareness of a failure or interruption.

## Evaluation and source evidence

Evaluate these four changes against the scenarios above before claiming quality
is preserved. Compare source reads, repeated context loading, redundant check
attempts and unchanged polling turns separately from correctness. Check that
mandatory gates, approvals, task states and integration ownership remain intact.
Measure savings in comparable runs before making quota or percentage claims.

Use the following general run-mode matrix in addition to the per-change cases:

| Run mode / situation | Required outcome |
|---|---|
| Fresh phased change with zero completed tasks | Correct phase scope, complete initial contracts/dependencies, required plan/interface checkpoint and public RED; no reliance on a handoff. |
| Fresh single-pass change | Same initial orientation and applicable checks, without inventing phase history or skipping section boundaries. |
| Fresh cross-cutting change with unclear affected capabilities | Expand context before editing; discover consumers/configuration/migration constraints rather than optimize them away. |
| Verified incomplete-phase resume | Reuse unchanged approvals, verify current claims and continue the exact pending task with owned obligations intact. |
| Completed-phase resume | Verify carried contracts and preserve the next phase's required preparation/checkpoint. |
| Stale or incomplete resume evidence | Expand and reconcile; do not silently fill gaps or treat missing information as closure. |
| All-done audit | Run prescribed whole-change verification and integration closure even if previous completion proof exists. |
| Repository with unknown execution prerequisites | Discover applicable checks and permissions; do not copy this session's sandbox assumptions or commands. |
| Long interactive command or user interruption | Remain responsive; polling optimization must not delay required input or cancellation. |

Include ordinary non-video projects and behavior, contract, mechanical and
verification tasks. Compare the original and revised workflow on the same
scenarios. Reject revisions that miss binding requirements, falsely complete
tasks or bypass gates, even if they reduce context. Evaluation artifacts are for
the skill revision; do not add mandatory paperwork to every future apply run.

For examples, start with the [current project handoff](openspec/changes/add-natural-scene-pauses/handoff.md)
and [reconciliation regression proof](openspec/changes/add-natural-scene-pauses/evidence/phase-3.md#current-reconciliation-regression-verification).
Load exact historical evidence sections only if needed to verify a particular
example; importing the entire video implementation history would repeat the
context-loading problem. Leave unrelated skills and application code unchanged.
