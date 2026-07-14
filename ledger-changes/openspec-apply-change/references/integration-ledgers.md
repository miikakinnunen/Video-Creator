# Integration Ledger Operation — Apply Reference

Read the shared schema at `~/project-skills/.claude/shared/ledger-schema.md`
first, in full. This file owns startup, ownership interpretation, task
completion levels, and conversational reporting. Dependency audits and closure
transitions have separate references.

## Startup ledger protocol (Step 3)

1. Read or create the project ledger, defaulting to
   `planning/integration-ledger.md`. Surface records whose `Needed by` names the
   current change or whose obligation domain overlaps its artifacts. Resolve
   each before the task loop as close-now, consume-and-carry-forward, or
   confirm-still-not-yet; update ownership when it changed.
2. Read or create the change-local ledger inside `tasks.md`. Cross-check every
   `PIL-N` link against the project ledger.
3. Run `references/dependency-audits.md`, **Dependency-surface audit**, for
   every declared blocking change. Record that no blockers were found when
   artifacts contain no `blocked-by` metadata; thematic overlap is not a
   blocker declaration.

Prefer block records from the shared schema. Read legacy tables, but rewrite
any edited legacy record as a block. Count status and record lines using the
schema's line-oriented patterns. Announce project and change-local
`Open`/`In progress`/`Deferred`/`Closed` counts plus relevant high-risk records.

The external dependency/configuration audit is reactive; run it from
`references/dependency-audits.md` when a task exposes a dependency and at phase
or final gates.

**Complete when:** both ledgers match the shared schema, every link resolves,
declared blocker surfaces are represented, and relevant starting records have
an explicit disposition.

## Ownership evidence

Classify every source used to assign future ownership:

- **Named owner:** explicitly assigns the capability to one change; record it
  as definitive.
- **Candidate owner:** suggests possible changes; keep the record `Open`, cite
  the source and candidates, and state the ownership decision still required.
- **Prerequisite:** earlier work required by an eventual owner; record it
  separately.
- **Related work:** thematic overlap without ownership; it is not evidence.

Flag ownerless work. A `Deferred` record remains traceable to the exact issue,
roadmap, proposal, task, or concrete trigger supporting its owner.

## Task completion levels

At classification, label every runtime-facing task with exactly one level;
label others `not runtime-facing`:

1. **Boundary implementation:** an injectable/public boundary is verified and
   an exact later task or phase owns runtime wiring. The task may be checked
   while its record remains `In progress`; describe it as boundary-only and
   name the wiring owner in the handoff.
2. **Runtime capability:** the task claims user/operator/command/route/UI
   reachability. Check it only after startup, registration, configuration, and
   runtime-smoke evidence prove the intended path.
3. **Deferred capability:** no current task owns reachability. Require verified
   graceful behavior and the named owner or concrete trigger from the shared
   schema. Candidate ownership remains `Open`.

At a phase gate, `In progress` blocks handoff when it contradicts a completed
task's level, blocks its claimed runtime path, or lacks an exact later owner.
Verified boundary-only staging may carry to its named later task or phase.

Before any `Closed` or `Deferred` transition, read
`references/closure-gates.md` and apply its closure rules.

## Conversational reporting

Perform every ledger read, write, audit, cross-check, and closure checklist;
compress only narration:

- session start: full counts and relevant high-risk records;
- per task: `none`, new record, status change, or closure attempt, with every
  mutation visible;
- phase gate: audited counts and unresolved records;
- handoff/final: carried obligations plus newly `Closed`/`Deferred` records.

Give a brief rationale for a per-task `none` delta. Keep unchanged record
descriptions in the durable ledger rather than repeating them conversationally.
