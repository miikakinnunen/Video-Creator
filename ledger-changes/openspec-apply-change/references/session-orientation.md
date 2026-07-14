# Session Orientation — Apply Reference

Read this once at apply Step 2. Select exactly one branch from the durable
handoff markers and phase plan in `tasks.md`.

## Contents

- Completed-phase resume
- Incomplete-phase resume
- Fresh phased start
- Fresh single-pass start
- Audit-only `all_done`

## Audit-only `all_done`

When the CLI reports `state: all_done`, select this branch before interpreting
phase-plan task counts or a stale mid-phase marker. Confirm that every task box
is checked. If any remains pending, display the CLI/artifact discrepancy and
wait for resolution.

Read the latest handoff, if present, as historical evidence rather than as an
instruction to resume a task. Cross-check its claimed files, commands, and
ledger state against the current tree. A later `MID-PHASE-HANDOFF` is superseded
for task selection only by the CLI `all_done` state plus fully checked tasks;
retain it as evidence that must reconcile with final state.

Skip phase-plan count comparison and implementation/interface approvals. Load
the complete task artifact, proposal, design, specs, both ledgers, and every
public/startup/config surface relevant to the change, then proceed to Step 3
and the final whole-change gate.

**Complete when:** CLI and task boxes agree on completion, historical handoff
claims are reconciled, and the whole-change audit context is loaded without
selecting a next implementation task.

## Resume from the latest handoff

Choose the last handoff block in file order. `PHASE-HANDOFF` means the named
phase completed. `MID-PHASE-HANDOFF` means the named phase remains incomplete;
resume it at its recorded next task. Checked tasks do not override a later
mid-phase marker.

### Completed-phase resume

Find the highest-numbered `<!-- PHASE-HANDOFF:N -->` block. Announce the mode
and display its carried decisions:

```text
↳ Resuming from Phase N handoff.

Carried decisions:
- <decision 1>
- <decision 2>
```

Cross-check every named file path or symbol against current code. When a claim
and code differ, display the exact discrepancy and ask the user to resolve it
before implementation. After a clean cross-check, extract the next phase's
section range and exact build command from the handoff; reuse both.

**Complete when:** every carried decision used by the next phase is present in
code, and the next phase scope and build command are known.

### Incomplete-phase resume

Announce `Resuming incomplete Phase N from a section-boundary handoff.` Read the
entire latest mid-phase block, task and ledger blocks, and files named under
`Changed public surfaces`, `Required artifacts and evidence`, and `Next task`.

Cross-check the block against current code, task checkboxes, recorded evidence,
and current ledger records. Re-run its focused checks before editing. Surface a
stale claim, failed check, or unrecoverable proof as an exact discrepancy and
wait for resolution. On success, continue the same phase from `Next task`.
Reuse the recorded interface approval unless the interface or contract has
materially changed.

**Complete when:** every resume claim and focused check is current, ledger and
checkbox state agree, and the exact next task is known.

## Fresh start with no handoff

Locate `<!-- PHASE-PLAN -->` at the top of `tasks.md`.

### Fresh single-pass start

When no phase plan exists, announce `Single pass` and place all sections in
scope. Section-continuation checkpoints still apply; completed-phase handoffs
do not because there is only one phase.

**Complete when:** all task sections are in one named phase scope.

### Fresh phased start

Extract `sections=N tasks=M` from the opening tag. Count current top-level
sections matching `## \d+\.` and pending tasks matching `- [ ]`. When either
count differs, show recorded and current counts and ask whether to proceed,
adjust the plan, or use a single pass.

When counts match, display the phase plan and ask whether to proceed, adjust,
or use a single pass. This approval may share one prompt with the Step 4
interface checkpoint only when both choices remain explicit.

- **Proceed:** lock the plan and start Phase 1.
- **Adjust:** confirm the revised boundaries, lock them, and start Phase 1.
- **Single pass:** put every section in scope and disable completed-phase
  handoffs.

**Complete when:** current artifact counts support the selected plan and the
user has approved the exact phase scope.
