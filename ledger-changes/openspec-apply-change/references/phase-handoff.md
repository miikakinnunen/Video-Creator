# Phase Boundaries and Handoffs — Apply Reference

Read this at a completed-phase gate, final gate, or before writing a completed-
phase handoff. Session orientation and mid-phase handoffs have separate files.

## Contents

- Build-check detection and the completed-phase gate
- Whole-change final gate
- Mandatory public-surface sweep and completed-phase handoff format

## Build check detection (used in the phase gate, step 2 below)

| Config file found | Command |
|---|---|
| `package.json` with scripts | Check in order: `typecheck` → `type-check` → `build` → `compile` → use first match as `npm run <script>` |
| `go.mod` | `go build ./...` |
| `Cargo.toml` | `cargo check` |
| `pom.xml` | `mvn compile -q` |
| `build.gradle` or `build.gradle.kts` | `./gradlew build` |
| `*.csproj` or `*.sln` | `dotnet build` |
| `pyproject.toml` or `setup.cfg` | check for `mypy`/`pyright` in dev deps → `mypy .` or `pyright` |
| `composer.json` | check for phpstan/psalm → `vendor/bin/phpstan analyse` or `vendor/bin/psalm` |

No recognisable config → do NOT silently skip:
```
⚠ No recognisable build config found — build gate skipped.
If this project has a build or type check step, specify the command
and it will be recorded in the handoff note for future phases.
Proceed without build check? (yes / specify command)
```
Wait for the user's response before writing the handoff note. If a prior
phase's handoff note already names a build check command, reuse it exactly.

## Completed-phase gate protocol (Step 6 boundary 2)

Only after the last task of a phase, when more phases remain:

1. Run the full test suite. A product/implementation failure → pause, do not
   write a handoff note. A clear invocation/infrastructure mistake may be
   corrected and rerun under `references/execution-safety.md`.
2. Run the build check (table above, or reuse the command from a prior
   handoff note). Apply the same failure-category rule; a genuine build error
   blocks the handoff, while a wrapper mistake may be corrected and rerun.
3. Both gates pass. Run the integration closure audit from
   `references/closure-gates.md` ("Phase-gate audit" section). This
   includes re-running the dependency-surface audit and the external
   dependency & configuration audit for anything newly consumed or
   introduced this phase — do not skip either because the phase felt
   small.
4. Ledgers updated. Run the mandatory sweep (below) before composing the
   note.
5. Write the handoff note inline, immediately after the last task line of
   the completed phase — never appended at the end of the file.
6. Display the phase-complete output (see `references/output-templates.md`)
   and STOP. Do not begin the next phase's first task. Do not read ahead.

**Pause if:** a task is unclear, implementation reveals a material design
issue, a product failure cannot be resolved safely without a decision, an
invocation mistake remains after the allowed corrected attempts, another
blocker is encountered, or the user interrupts.

## Final gate protocol

Run this when every task is checked, including an initial CLI `all_done`
session. This is a whole-change audit, not a completed-phase handoff:

1. Run the full test suite. Apply `references/execution-safety.md`; a product
   failure blocks completion.
2. Run the detected build check or exact command recorded by a prior handoff.
   Resolve the no-recognisable-build branch above before proceeding.
3. Build the whole-change public-surface set from the proposal, design, specs,
   tasks, handoffs, and current diff/history. Re-read every relevant DI root,
   startup path, route/command/UI registry, API client, provider registry,
   config schema, migration/deployment file, adapter factory, and public export.
   An empty current-session touched-file list is not evidence.
4. Re-run `references/dependency-audits.md`, **Dependency-surface audit**, for
   every declared blocker and every dependency capability consumed by the
   change, rather than only those newly consumed in one phase.
5. Re-run `references/dependency-audits.md`, **External dependency and
   configuration audit**, across the whole change.
   Verify actionable missing/invalid behavior and discoverable setup for every
   introduced dependency.
6. Re-read both ledgers, cross-check every link, and run the closure checklist
   in `references/closure-gates.md` for every `Closed` record relevant to the
   change. Confirm each `Deferred` record still has a named owner/trigger and
   proof of graceful behavior in the current code. Re-run environment-sensitive
   or otherwise stale proof.
7. Run the mandatory sweep below over the whole-change surface set, interpreting
   each "this phase" item as "this change." Reconcile all findings into the
   ledgers and execute `references/closure-gates.md`, "Final completion
   check."
8. Display full completion only when every gate passes. A final gate writes no
   phase handoff.

**Complete when:** suite and build pass, every runtime and configuration surface
has current whole-change evidence, all substantive ledger records are Closed or
validly Deferred, and the final display makes no phase-handoff claim.

## Mandatory public-surface sweep

For a completed phase, sweep the **public surface files** tracked during its
loop before writing the note. For a final gate, sweep the whole-change surface
set built by the final protocol. These are files callers or later phases import,
extend, register, or call directly. Exclude implementation bodies, tests, and
internal helpers whose violations self-correct through tests/build.

**Enforcement test for every candidate item:** could a later phase violate
this while all tests still pass and the build stays clean? If yes →
document it. If a violation would immediately fail a test or the build, it's
self-enforcing — skip it.

1. **Discriminated type completeness** — full value set of every
   enumeration/union/status field introduced this phase. Unconditional, no
   filtering. Incomplete value sets are the highest-risk silent failure.
2. **Conventions a later phase must continue** — structural/behavioral
   patterns established (error-return strategy, mutation rules, structural
   patterns) that a later phase must follow when *extending* this phase's
   code. Apply the enforcement test.
3. **Design divergence** — re-read only the design.md sections covering this
   phase's scope. Any divergence, however small, goes in "Design
   divergence" with the reason.
4. **Exact values later phases will reference** — file paths, registration
   key strings, schema field names, as exact literal values with file/line
   references, not descriptions.
5. **Integration closure obligations** — see
   `references/closure-gates.md`. What runtime wiring or operator
   dependency did this phase introduce or rely on? Record or leave open in the
   appropriate ledger.
6. **Dependency-surface completeness** — for every dependency this
   phase consumed, did it expose the *entire* piece of that dependency's
   interface relevant to this phase's scope, or only part of it? If only
   part, confirm the dependency-surface ledger record exists and its `Needed
   by` remains accurate. It may be `Deferred` only after graceful behavior is
   verified; otherwise keep it `Open`/`In progress` and apply the completion-
   level gate. Do not let partial exposure go unrecorded because no test caught
   it; tests only fail for things someone thought to test.
7. **External dependency & configuration completeness** — for every
   env var, credential, local tool, CLI, binary, port, feature flag,
   provider/model selection, database URL, storage bucket, or webhook this
   phase introduced or now depends on, run the external dependency &
   configuration audit in `references/dependency-audits.md`. Confirm an
   actionable startup/first-use failure message and a discoverable setup
   step exist for each — a feature that only works because it happens to
   be configured on the machine that built it is not done.
8. **Completion-level honesty** — for each completed runtime-facing task,
   confirm its claimed level from `references/integration-ledgers.md`.
   Boundary-only tasks may carry `In progress` wiring only with an exact later
   task/phase owner. Runtime-capability tasks require actual reachability
   evidence. Work with no current-task owner must have a shared-schema-valid
   future owner/trigger and verified graceful behavior, or block handoff.

## Handoff Note Format

Write exactly this block, inline after the completed phase's last task:

```markdown
<!-- PHASE-HANDOFF:N -->
### ↳ Phase N Handoff — Sections X–Y complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ <test count> tests passing · build clean · branch: <branch-name>
**Build check:** <exact command used>
**Test directory:** tests/<NN>_<change-name>/

**Decisions carried forward:**
- <file path or symbol>: <decision — must be verifiable by reading that file>

**Patterns established:**
- <convention that later phases must continue>

**Approved contract sketches used by later phases:**
- <public boundary/schema/protocol and the file or artifact that fixes it>

**Design divergence (if any):**
- design.md said <X>, implemented as <Y> because <reason>

**Next phase covers:** Sections A–B — <section titles>
**Focused checks for next phase:**
- `<exact narrow command>` — <what it efficiently verifies>
**Integration closure status:** <closed/open/in progress/deferred counts and any
high-risk Open or In progress PIL-N/ICL-N IDs, plus any Deferred records whose
"Needed by" points at the next phase or a future change>
**Resume:** Clear context → `/opsx:apply <change-name>`
<!-- END-PHASE-HANDOFF:N -->
```
