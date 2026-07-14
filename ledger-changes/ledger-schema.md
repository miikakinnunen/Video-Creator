# Ledger Schema — Shared Contract

This file is the shared data contract between `openspec-propose` and
`openspec-apply-change`. It contains only what both skills must agree on
byte-for-byte: record shape and status meaning. Propose seeds records against
this schema; apply reads and closes records against this same schema. If this
file diverges between the two skills, apply will encounter records it can't
correctly interpret — keep this file physically shared (symlinked), not
copy-pasted, if your skill loader allows it.

Everything about *when* to run which audit, *how* to seed a record, or *how*
to close one lives in each skill's own `references/integration-ledgers.md`
— not here.

## Two ledgers

- **Project-level** (`planning/integration-ledger.md` by default, or an
  existing equivalent path): obligations that span multiple changes.
- **Change-local** (a block inside the current change's `tasks.md`):
  obligations this change introduces, consumes, defers, or closes. Links to
  project records via a `PIL-N` reference where applicable.

Neither is a bug tracker. It answers one question honestly at any point:
**"If I ran this today, what would silently not work, and who is supposed
to fix it?"**

## Status definitions

- `Open` — must be closed before *this* change can be considered fully
  usable. Something that should already work today does not.
- `In progress` — active work started, verification has not passed yet.
- `Closed` — closure implemented and verified; Verification field names the
  exact check that passed.
- `Deferred` — intentionally not implemented now. Requires ALL of:
  1. The graceful behavior for the missing piece has been implemented and
     verified (not just assumed) — e.g. a 501/"not configured" response, a
     disabled button with an explanatory message, a documented manual
     step.
  2. A **named owner** in "Needed by": the specific future change/slice ID
     if already identified in the roadmap, or a concrete trigger
     description if not yet named. A bare "later" or "future work" is not
     an acceptable value.
- `Not applicable` — a suspected obligation was investigated and proven
  unnecessary.

## Record templates

**NEW:** New ledgers MUST use block records instead of wide Markdown
tables. Legacy table ledgers MAY be read during transition, but any record the
agent edits should be rewritten as a block record. The block shape keeps each
field searchable with simple line-oriented tools and avoids wasting apply
context on very wide table rows.

Project-level ledger file, created if missing:

```markdown
# Integration Ledger

Tracks cross-change runtime wiring, external dependencies, configuration,
adapters, and reachability obligations. OpenSpec changes should link their
local integration closure ledgers to relevant records here.

## PIL-1: No cross-change integration obligations identified yet

Status: Open
Introduced by: Initial proposal pass
Needed by: Future changes
Required closure:
- Re-check during propose/apply whenever a service, adapter, runtime dependency, or public surface is introduced.
Verification:
- Apply integration closure audit
```

Change-local ledger block, inserted into `tasks.md` immediately after the
phase plan block (if one exists) and before the first task section:

```markdown
<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: No change-local integration obligations identified yet

Status: Open
Project row: none
Source: Initial proposal pass
Needed by: —
Required closure:
- Re-check during apply whenever a service, adapter, runtime dependency, or public surface is introduced.
Verification:
- Apply integration closure audit

<!-- END-INTEGRATION-CLOSURE-LEDGER -->
```

`Open` records may use `—` in "Needed by" since they should close within the
current change. `Deferred` records must populate it with a named owner.

**NEW:** Status counting should be line-oriented: count `^Status: Open$`,
`^Status: In progress$`, `^Status: Closed$`, `^Status: Deferred$`, and
`^Status: Not applicable$` inside the ledger scope. Count records with
`^## PIL-[0-9]+:` in the project ledger and `^#### ICL-[0-9]+:` in a
change-local ledger block. Cross-check change-local links with
`^Project row: PIL-[0-9]+$`.

## What counts as an obligation

- Startup/runtime wiring, dependency injection, service registration,
  plugin/route/command registration, cron/queue/event wiring, migrations,
  build/packaging/deployment config, UI navigation reachability.
- External configuration: API keys, env vars, credentials, local tools,
  browser binaries, CLIs, ports, feature flags, model/provider selection,
  database URLs, storage buckets, webhooks.
- Adapter/client implementations for external systems — not just mocked
  test boundaries.
- Graceful unavailable/missing-configuration behavior for optional
  dependencies.

## Verification field rule

Name the concrete proof: a test file/scenario, build/type check, route
smoke test, CLI command, migration dry-run, browser smoke test, deployment
check, or documented manual check that has actually been performed. Never
"verify later."
