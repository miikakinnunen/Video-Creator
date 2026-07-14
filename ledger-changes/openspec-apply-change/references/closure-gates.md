# Integration Closure Gates — Apply Reference

Read before a `Closed` or `Deferred` transition and at phase/final gates.

## Phase-gate audit

1. Re-read both ledgers.
2. Re-read public/startup/config surfaces touched this phase: DI and startup
   roots, route/command/UI registries, API clients, provider registries, config
   schemas, migration/deployment files, and adapter factories.
3. Run both audits in `references/dependency-audits.md` for dependencies newly
   consumed or introduced this phase.
4. Assign each relevant record `Closed`, `Deferred`, `In progress`, `Open`, or
   `Not applicable`.
5. Cross-check every local `PIL-N`; add a project record for cross-change impact
   with no project-level record.
6. Apply the closure checklist before `Closed`.
7. Use `Closed` only when the `Verification` field names proof that passed and
   observes the closure claim.
8. Use `Deferred` only after verified graceful behavior and a named owner or
   concrete trigger. Candidate or related work is insufficient.
9. Apply task completion levels. False runtime-complete claims and ownerless
   paths block handoff; verified boundary-only work may carry to an exact owner.

## Closure checklist

Answer every item against real code and the intended runtime surface:

1. **Implemented:** the code, route, command, UI, config, adapter, or setup
   documentation satisfying `Required closure` exists.
2. **Reachable:** a real caller reaches it through intended startup,
   registration, route, command, UI, or export—not only a fixture or mock.
3. **Verified:** the `Verification` check passed and observes this claim.
4. **Configuration-safe:** every external requirement has verified actionable
   missing/invalid behavior plus discoverable setup, or a separate unresolved
   record.
5. **Dependency-complete:** each consumed capability is exposed/handled or has
   an ownership-valid record; `Deferred` additionally has graceful proof.
6. **Verification field current:** it names the concrete test, build/type check,
   route/CLI/browser smoke, migration check, documentation review, or performed
   manual check.

A failed item keeps the record `Open`/`In progress`; use `Deferred` only when
all shared-schema requirements pass.

## Final completion check

Resolve placeholder "no obligations identified" records to `Not applicable`
or replace them with final-audit findings. Every substantive `Open` or
`In progress` record blocks completion. Summarize each `Deferred` record's
verified graceful behavior and named owner/trigger; candidate ownership remains
`Open`. Suggest `/opsx:archive` only after these conditions pass.

**Complete when:** every substantive record is `Closed`, validly `Deferred`, or
proven `Not applicable`, with concrete current evidence.
