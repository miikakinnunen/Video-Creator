# Bounded Batches — Apply Reference

Read this only before proposing or executing a bounded batch. Ordinary apply
execution remains one task at a time.

## Eligibility

You MAY propose a bounded batch instead of single-task execution only when
ALL conditions hold:

- The tasks are adjacent within the current phase and belong to one
  user-facing UI/API workflow or one public client/server contract.
- The tasks share the same focused verification suite, or one integrated
  behavior test can honestly cover the acceptance scenarios better than
  artificial task-by-task tests.
- No task introduces an unrelated runtime dependency, migration,
  security/authz decision, persistence-format change, or cross-module public
  surface outside the named workflow.
- Classify every task up front and list the concrete scenarios/checks that
  will prove each task.
- Name the exact task range, public files likely touched, ledger records
  progressed/closed/deferred, and the rollback boundary before editing.
- The batch does not cross a top-level section boundary. Every completed
  section triggers the section-continuation protocol.

Batching is a verification convenience for one coherent workflow, not
permission to broaden scope or skip task classification.

## Approval

Bounded batch mode is user-blocking unless the user already approved the exact
task range in the current conversation. Ask: *"Proceed with this bounded
batch?"* Wait before editing.

## Execution and verification

Repeat apply Step 6 task-loop items 1 and 2 for every task in the approved
batch before writing tests. Create the smallest set of public-facing RED tests that
collectively observes the listed task scenarios. Behavior-bearing batches
still require at least one failing public-interface test before
implementation. Add another focused failing test whenever one integrated test
cannot observe a task's acceptance scenario; otherwise remove that task from
the batch.

Mark individual task checkboxes only after the batch verification proves that
task's scenario or check. Map passing evidence back to each task and mark tasks
complete one by one. If the batch partially passes, leave every unproven task
unchecked and report the exact remaining proof gap.
