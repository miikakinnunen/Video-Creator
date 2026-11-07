# Readiness policy follow-up — 2026-11-07

## User decision and scope

The user explicitly requested 60 seconds for readiness checks going forward after
experiencing a timeout at 30 seconds. `renderInspectionBudgetMs = 60_000` is the
shared default for renderer parent/inner-worker and bounded workflow reads.
The working tree already contained that value before this follow-up; this work
makes it the documented policy and reconciles its public-contract tests.

Discovery remains at most 5,000 ms and remaining inspection time. Both full
validation passes, actual current source/document/member checks and final
activation/approval barriers, independent enqueue/pre-command validation, no
completed readiness cache, named failures and admission through actual cleanup
remain required. This change does not set new acoustic-generation, preview,
render-execution or output-inspection limits and adds no operator setting.

## Executed verification

- RED: the former `names unfinished package-readiness` public preflight test
  expected a timeout at 30 seconds and failed because inspection was still
  pending with the existing 60-second runtime. This reproduced the outdated
  assertion rather than temporarily reverting the runtime or touching a project.
- GREEN: `npm test -- tests/34_render-readiness-timeout --maxWorkers=2`:
  **15 files / 362 tests passed**. Executed outside the sandbox for real child,
  worker and local HTTP capabilities. `npm run build` passed.
- `inspection-deadline.test.ts` proves pending at the former 30-second cutoff,
  successful ready publication at 45 seconds, and named non-ready timeout at
  60 seconds across unfinished dependencies. The positive is a controlled clock/
  adapter contract test, not a representative real-project timing measurement.
- `default-inspection-wiring.test.ts`, `workflow-readiness.test.ts` and
  `partial-client-failures.test.ts` prove default worker/shared workflow budgets,
  timeout metadata and direct/aggregate/narrow HTTP/client partial resources.
- `discovery-cleanup.test.ts` retains the five-second discovery cap, the
  1,200 ms remaining-budget case near the new deadline, and child cleanup.
  `inspection-admission.test.ts` retains exclusion through actual settlement.
- Remaining authority/preparation/source-freshness, launch-freshness and 140
  mounted package-action/retry cases pass in the same selection. Frontend
  diagnostic fixtures now display a 60,000 ms budget.
- Strict validation passed for both `render-readiness-timeout` and the refreshed
  `improve-acoustic-boundary-recovery` proposal. The acoustic change's 22 tasks
  and six Open local integration records remain unexecuted and Open.

## Historical evidence remains historical

The original 28 completed tasks, 3,392-test repository gate and six real-tool
ready samples (~14.7–15.3 seconds) retain their exact historical policies and
conditions. Original 15-/30-second test descriptions, archived project-record
proof and measurement scripts are not rewritten as 60-second measurements.
No new full-repository gate or representative real-project performance result
is claimed here. No live render, source/media/package regeneration, approval or
project mutation was performed for this policy follow-up.
