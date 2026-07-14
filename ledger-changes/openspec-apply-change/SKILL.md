---
name: openspec-apply-change
description: Implement an OpenSpec change with risk-adjusted TDD, runtime integration closure, and resumable phase gates.
license: MIT
compatibility: Requires the openspec CLI and the shared ledger schema at ~/project-skills/.claude/shared/ledger-schema.md.
disable-model-invocation: true
metadata:
  author: openspec (modified for TDD hybrid workflow + wiring-focused ledger)
  version: "2.0"
  generatedBy: "1.3.1"
---

Implement one OpenSpec change through a **closed loop**: orient from artifacts,
classify before editing, prove the task at its public boundary, close or assign
every runtime obligation, and stop only at a verified task or session boundary.
Enter this loop whenever tasks exist, including partial or interleaved
implementation. When implementation exposes a design problem, propose an
artifact update and pause before the material decision.

If this complete file is already present in an injected `<skill>` block with a
resolvable source path, use that block as the full read. Resolve every relative
pointer below from that source directory. Otherwise read this file from disk
before acting.

## Reference triggers

Read each reference in full when its trigger fires. Its named protocol is the
single source of truth; the steps below select protocols rather than restating
them.

| Reference | Trigger |
|---|---|
| [session-orientation.md](references/session-orientation.md) | Step 2 only: select fresh/resume and phased/single-pass branch |
| [section-handoff.md](references/section-handoff.md) | A completed section with another section remaining in the current phase |
| [phase-handoff.md](references/phase-handoff.md) | A completed phase; final gate; before a completed-phase handoff |
| [integration-ledgers.md](references/integration-ledgers.md) | Step 3 startup; task completion level, ownership, or ledger reporting question |
| [dependency-audits.md](references/dependency-audits.md) | Step 3 blocker audit; a task consumes/introduces a dependency; phase/final resweep |
| [closure-gates.md](references/closure-gates.md) | Before `Closed`/`Deferred`; phase and final integration closure |
| [tdd-classification.md](references/tdd-classification.md) | Before the first task this session; whenever classification or verification is ambiguous |
| [interface-readiness.md](references/interface-readiness.md) | Phase preparation; any later uncovered major seam |
| [bounded-batches.md](references/bounded-batches.md) | Before proposing or executing a bounded batch |
| [execution-safety.md](references/execution-safety.md) | Any command failure; before a local app/browser/runtime smoke |
| [output-templates.md](references/output-templates.md) | Any progress, handoff, completion, or issue-pause display whose exact shape is not already in context |

## Safety invariants

These bind every branch and may be strengthened by a reference:

- **Public RED:** Begin every behavior task with a meaningful failing test
  through a public interface. Preserve correct code; one approved coherent
  behavior cycle may cover closely related scenarios. Outside an approved
  bounded batch, keep that cycle inside one task; the batch protocol is the
  only multi-task exception. Keep unrelated behavior in a separate cycle.
- **Honest completion:** Match each runtime-facing task to `boundary
  implementation`, `runtime capability`, or `deferred capability`. Runtime
  capability requires real startup, registration, configuration, and
  reachability evidence; domain tests or mocked boundaries alone prove less.
- **Owned closure:** Keep a runtime path incomplete while a blocking
  integration record is `Open` or `In progress`. Boundary-only work may carry
  forward only to an exact later task or phase. Deferral requires verified
  graceful behavior and a named owner or concrete trigger.
- **Complete dependency surface:** Audit every declared blocking change. Record
  each intentionally unexposed consumed capability until graceful behavior and
  ownership make deferral valid.
- **Configuration safety:** Every introduced env var, credential, tool, binary,
  port, feature flag, provider/model selection, database URL, storage bucket,
  webhook, or equivalent dependency has an actionable missing/invalid failure
  and a discoverable setup step, or an unresolved ledger record.
- **Scoped execution:** Implement only the current task or approved bounded
  batch, inside the current section and phase. Mark a task complete only after
  its selected verification passes and its ledger delta is durable.
- **Verified boundaries:** A phase handoff or full-completion claim requires
  the prescribed suite, build check, integration audit, and public-surface
  sweep. A mid-phase handoff records incomplete obligations without presenting
  them as closure.

## Operating steps

### 1. Orient to the change

Select the provided change, infer it from clear conversation context, or
auto-select the sole active change. When selection remains ambiguous, run
`openspec list --json` and ask the user to choose. Announce:
`Using change: <name>` and explain how to override it.

Check the git branch. If it is neither `<change-name>` nor
`<NN-change-name>`, notify the user and ask whether to stop for a manual switch
or proceed intentionally. Wait for that decision; the user performs any switch.

Run:

```bash
openspec status --change "<name>" --json
openspec instructions apply --change "<name>" --json
```

Capture `schemaName`, the task artifact, `contextFiles`, progress, task status,
and the dynamic instruction.

- `state: blocked` — display the reason and suggest
  `openspec-continue-change`, then pause.
- `state: all_done` — continue through Steps 2 and 3, then run Step 7's final
  gate without entering the task loop.
- otherwise — continue normally.

**Complete when:** one change, branch decision, schema, task source, context
paths, CLI state, and dynamic instruction are known, or a blocker is displayed.

### 2. Establish session scope from artifacts

Read the task artifact, including handoff and ledger blocks, first. Read
`references/session-orientation.md` and select exactly one branch:

- audit-only `all_done`;
- completed-phase resume;
- incomplete-phase resume;
- fresh phased start; or
- fresh single-pass start.

Follow that branch's approval and handoff/code cross-check rules. Use concrete
paths from `contextFiles`; never guess artifact names.

On a verified resume, load the handoff-selected context first. On a fresh
start, targeted loading is allowed only when the phase plan is current, tasks
map exactly to named capability specs, boundaries are explicit, and no stale
count, missing scenario, ambiguity, or unclear blocker exists. Targeted fresh
context includes the complete proposal, tasks/phase plan/ledger blocks,
complete current capability and cross-cutting specs, and relevant design
decisions and risks. Announce the exact paths and sections selected.

Switch to every `contextFiles` path when a handoff claim is stale, a scenario
cannot be located, a design/spec question is ambiguous, or cross-module impact
is unclear. Load a capability's complete spec before using it.

**Complete when:** the session is in one named phase mode, every handoff claim
used for resumption matches code and durable evidence, phase scope is approved
when required, and the loaded artifact set can explain every in-scope task.

### 3. Establish integration closure

Read `references/integration-ledgers.md` and its shared schema on the first
ledger use this session. Execute its startup protocol:

1. read or create the project ledger and resolve records relevant to this
   change;
2. read or create the change-local ledger and cross-check every project link;
3. audit the surface of every declared blocking change.

Announce both ledger paths, status counts, and relevant high-risk records. The
external dependency/configuration audit remains reactive per task and receives
a complete resweep at phase and final gates.

**Complete when:** both ledgers conform to the shared schema, their cross-links
resolve, declared blocker surfaces are accounted for, and every relevant open
obligation has an explicit current disposition.

### 4. Prepare the phase

For a task-bearing run, read `references/tdd-classification.md` once and
`references/interface-readiness.md`. Stay inside the current phase's sections.

Present one interface checkpoint containing:

- the first task's planned interface and contract sketches for every known
  major seam in the phase;
- dependencies to inject and deep-module boundaries to extract;
- how existing `Open` and `In progress` obligations will be closed, deferred,
  progressed, consumed, carried, or added to; and
- carried decisions on resume.

Ask `Does this interface approach look right before I start?` and wait. Combine
this with fresh phase-plan approval only when both decisions are explicit.
Include every materially unresolved, hard-to-reverse contract decision.

Use `tests/{NN}_{change-name}/` for every phase. Reuse the recorded or existing
directory. Track public surface files and ledger obligations throughout the
phase. Public surfaces are exports, registrations, and interfaces later phases
import, extend, register, or call—not implementation bodies, tests, or internal
helpers.

**Complete when:** the phase boundary and interfaces are approved, major seams
are identified, the test directory is stable, and carried obligations have an
in-phase disposition.

### 5. Display the starting state

Display the schema, phase mode and scope, overall and in-phase progress,
remaining tasks, both ledger paths/counts, high-risk records, and the dynamic
CLI instruction. State that behavior work uses public-interface
RED–GREEN–REFACTOR while contract, mechanical, exploratory, and verification
work use their smallest reliable checks.

**Complete when:** the user can see exactly what will be implemented, how it
will be verified, and which integration risks remain.

### 6. Execute the task loop

Process pending tasks in order, one at a time. A bounded batch is an explicit
branch: read `references/bounded-batches.md` and obtain its required approval
before editing.

For every task or approved batch:

1. **Classify.** Announce overall and phase position. Choose exactly one of
   `behavior`, `contract`, `verification`, `mechanical`, or
   `exploratory-design` under `references/tdd-classification.md`, with a
   one-sentence reason. Ask only when classification remains genuinely
   ambiguous and a wrong choice could waste substantial work or hide risk.
   For behavior or contract work, locate its GIVEN/WHEN/THEN scenario in the
   specs or derive it explicitly from proposal/design. For other categories,
   name the relevant command, changed artifact, or finding. State the runtime
   completion level or `not runtime-facing`.
2. **Choose proof.** Name the classification's verification. When skipping
   RED, first say why a failing behavior test would be low-signal or
   impossible without testing implementation details, then answer `If this
   classification is wrong, what would fail?` with a concrete check; add a
   public smoke or reclassify when no check protects a public contract or
   runtime effect. Answer `Does this task create, consume, or reveal an
   integration closure obligation?` Give a brief reason when the answer is
   no; persist any ledger delta immediately when it is yes.
3. **Execute.** Follow the classification protocol in full. Behavior work
   proves public RED, adds only the named behavior family, refactors while
   green, and maps every scenario to passing evidence. Non-RED work makes the
   smallest scoped change and reclassifies before implementing newly revealed
   behavior.
4. **Resolve evidence.** Compress passing output to exact command, status, and
   useful counts. Expand it for failures, flakes, exact runtime-smoke evidence,
   a requested output artifact, or proof that cannot be represented by
   command/count/status. On failure, read `references/execution-safety.md`;
   apply its failure classification and correction limit. Before runtime
   smoke, apply its workspace, cleanup, and evidence rules.
5. **Commit task state.** Apply the completion levels in
   `references/integration-ledgers.md` and any required transition checklist in
   `references/closure-gates.md`. After verification and ledger updates, change
   the task checkbox to complete before selecting more work. For a batch, map
   evidence and checkbox state per task; leave every unproven task pending.

Pause before further edits when the task is unclear, a material design choice
appears, a product failure needs a decision, corrected invocation attempts are
exhausted, another blocker appears, or the user interrupts. Suggest artifact
updates for newly discovered design issues.

After each completed task, apply the first matching boundary:

1. section complete with another section in this phase — run the
   user-blocking section-continuation protocol in
   `references/section-handoff.md`;
2. phase complete with later phases — run its complete phase-gate protocol,
   write the verified handoff, display completion, and stop without reading or
   beginning the next phase;
3. tasks remain in this section — continue the loop;
4. all tasks complete — continue to Step 7.

**Complete when:** each processed task has classification, public or
risk-proportional proof, mapped scenario evidence, an honest completion level,
durable ledger state, and a matching checkbox; execution has reached the first
applicable verified boundary.

### 7. Close the run honestly

Use `references/output-templates.md` for the matching display.

When every task is checked—including an initial `all_done` state—run the
**Final gate protocol** in `references/phase-handoff.md`.

Suggest `/opsx:verify` and `/opsx:archive` only after all required runtime paths
are closed and every remaining `Deferred` item has verified graceful behavior
plus a named owner or trigger. Otherwise display the precise pause state and
next decision.

A final run performs the quality gates without writing a phase handoff.

**Complete when:** the run ends in exactly one truthful state: blocked,
mid-phase handoff, completed-phase handoff, or fully verified implementation.
