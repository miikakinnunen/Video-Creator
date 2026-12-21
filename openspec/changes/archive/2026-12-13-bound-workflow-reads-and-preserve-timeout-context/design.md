## Context

The app already guards navigation, workflow refresh, and stage reads by request generation. Ordinary reads can still keep pending state active indefinitely. The shared transport attempts JSON decoding before checking HTTP status, so a gateway's HTML response can hide its status. The browser deadline helper already bounds render observers even when an injected transport ignores abort. Server-side render inspection separately reports typed timeouts, busy checks, and recovery guidance within otherwise readable results.

## Goals / Non-Goals

- Bound dashboard reads during project opening, including the read after confirmed project creation, and stage evidence reads during navigation, explicit refresh, and ordinary post-action reconciliation.
- Preserve lightweight initial project discovery, mutation ownership, render tracking, package readiness recovery, and exact-output assessment and publication checks at their existing entry points.

## Decisions

1. **Keep the observation policy at the shell read boundary.** Build on `readWithDeadline` so the shell can distinguish its own deadline from scope cancellation and can settle even when transport ignores abort. Use a short delay before showing a still-checking status. Set finite in-code budgets by read class, verify them against the actual route budgets, and give any route that can invoke bounded inspection enough time for its documented server allowance plus transport margin. A compound dashboard-then-stage refresh uses a finite budget for each leg, with the delayed status naming the leg in progress. This allows a successful dashboard to remain usable when stage evidence stalls.
2. **Propagate scope and retain publication guards.** Thread optional signals through dashboard and stage client methods and all nested Storyboard requests. Cancel scopes on navigation, supersession, or unmount where they lose ownership. Keep generation and identity checks on outcome publication, pending cleanup, and retry so an older completion cannot affect the current selection. Let independently owned dashboard reconciliation finish when only a stage scope is superseded. Preserve the specialized assessment observer's own signal, deadline, and exact binding.
3. **Present failures with their source and recovery.** Keep HTTP status and parsed structured error details on HTTP failures. On a non-JSON failure use the status and safe shell copy. Treat body cancellation as cancellation and a malformed successful response as an invalid response. Give browser deadline, network failure, gateway status, typed inspection timeout or busy, and structured prerequisites distinct feedback. Keep independently available resource data and server recovery guidance visible, including the Storyboard resource group and Render/Review & Publish aggregates.
4. **Retry observations by scope.** Route project-open retry to the affected project card, including a project whose creation succeeded before its dashboard read failed. In the stage panel, retry the failed ordinary read with the same current project, stage, and applicable package selection. Label retained evidence as potentially stale and keep guards for actions that require fresh authority. Post-action refresh keeps its own acknowledgment, unknown-result recovery, and targeted read-only retry. Existing render-attempt, package-readiness, and exact-output observers retain their dedicated retry paths.

## Risks / Trade-offs

- A browser deadline ends observation and asks the transport to cancel. Backend work can still be active, so the shell preserves typed busy guidance and offers an explicit retry.
- Storyboard reads independent editorial, visual, and generated resources. Bound the group with a common observation budget while keeping completed siblings available if another resource stalls.
- A retry can complete after the operator moves to a different project, tab, or task. Reapply the same identity and generation checks used for the initial read, including for delayed feedback and pending cleanup.
