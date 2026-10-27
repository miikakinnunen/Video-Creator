# Phase 1 evidence

## Approved interface and scope

The user replied `proceed` to Phase 1 (Sections 1–2, 11 tasks) and the interface
checkpoint on 2026-10-27. Shared pure numeric authority, exact groups, separate
speech plans and injected evaluated candidates were approved. Runtime persistence,
startup, transports and UI remain Phase 2. Test directory:
`tests/32_resolve-numeric-acoustic-references/`. Build check: `npm run build`.
See [contract inventory](../contract-inventory.md#phase-1-pure-interfaces).

## Task 1.1

Classification: exploratory/design — inspect existing contracts and fix the
implementation contract before new writes. Completion level: not runtime-facing.
No RED: this task changes design/evidence only. If misclassified, public numeric
request/reference regressions and current/legacy reconciliation tests would
observe a runtime difference; no runtime file is modified here.

Acceptance map:
- Grammar, TTS request/state/provenance, legacy/current source ownership and
  binding/readiness consumers: [inventory](../contract-inventory.md#existing-public-surfaces-and-consumers).
- Exact plan/choice/evidence/correction/pacing versions and transport decisions:
  [versions](../contract-inventory.md#version-allocation-and-frozen-compatibility),
  [operations](../contract-inventory.md#phase-2-transport-and-side-effect-contract).
- Sibling ownership and dependencies:
  [disposition](../contract-inventory.md#integration-and-dependency-disposition),
  cross-checked sibling proposal coordination note and project active PIL blocks.
- Task-order conflict and concrete proposed correction:
  [pending decision](../contract-inventory.md#task-order-issue-and-proposed-correction).

Public runtime surfaces changed: none. New execution tests: none. New dependency:
none. Verification:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts --maxWorkers=2` → PASS, 3 files / 44 tests. Existing compatibility baseline only, not numeric enhancement acceptance.
- `openspec validate resolve-numeric-acoustic-references --strict` → PASS.
- `git diff --check` → PASS.
- Manual source cross-check of the named public symbols, current version constants,
  provider request, client request helper and sibling ownership note → complete.

Ledger delta: ICL-1/2/4/5 and PIL-45/49/54 → In progress for the completed
inventory; runtime implementation and proof remain with the exact task owners
above. ICL-3/6 and PIL-48/55 remain Open. Project counts now 4 Open / 3 In
progress / 3 Deferred / 45 Closed; local 2 Open / 4 In progress. No record closed
or deferred. Existing caption archive/history unchanged.

Task 1.1 complete. Execution pauses before 1.2 pending the explicit task-order
correction decision linked above. This is an issue pause, not a section/phase
handoff or implementation completion.

## Task-order correction approval

The user replied `i approve` on 2026-10-27 to the concrete correction in the inventory. Task IDs/counts, scenarios and phase boundaries stay unchanged. Section 1 owns passing current-behavior characterization and executable acceptance data; Section 2 owns public RED–GREEN behavior implementation. This approval resolves the task 1.1 issue pause.

## Task 1.2

Classification: verification — approved current-behavior characterization through
existing public interfaces. Completion level: not runtime-facing (no runtime change).
RED skipped because this task documents the present bug, not its implementation;
if incorrectly treated as final acceptance, the explicitly required task 2.2–2.3
public acceptance assertions would fail. The diagnostic suite must be replaced
when desired resolution/review behavior is introduced, not preserved as policy.

Proof: `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/reference-characterization.test.ts --maxWorkers=2`
→ PASS, 1 file / 3 tests.

Scenarios: algorithm-3 approved twelve/measured 12, digit-only 12/12 and
1989/1989 all reach semantic boundaries; context construction rejects the literal
numeric reference and expected-reference lookup independently returns the digits.
Deep before/after comparison preserves effective captions, raw text/confidence/IDs/
timing, input audio identities and all fixture inputs. This uses synthetic timing
and no WAV/model/provider; it establishes neither real audio quality nor synthesis
provenance. Desired twelve/12 and saved-authority references belong to 2.2–2.3;
digit-only synthesis/default and historical review distinctions also belong to
2.5–2.7.

Ledger delta: none — existing ICL-1/2 own the characterized gap and remain In
progress; no new runtime dependency or surface was added. Task 1.2 complete.

## Task 1.3

Classification: contract — executable acceptance data and its type/integrity
checks only. Completion level: not runtime-facing. RED skipped because no parser,
resolver or runtime behavior is introduced; manufacturing RED would only test
data construction. If misclassified, the owning Section 2 public behavior suites
and the build would fail. Data-integrity checks alone do not establish acceptance.

Changed artifacts:
- `tests/32_resolve-numeric-acoustic-references/numeric-acceptance-matrix.ts`: typed
  original UTF-16 ranges and exact string semantics, both-direction correspondence
  for cardinal/ordinal/year/decimal/percentage/money/date/digits; unsupported syntax
  and semantic conflicts, synthesis-versus-historical policies, repeated occurrence
  ranges and independent source/cut/legacy authority cases.
- `tests/32_resolve-numeric-acoustic-references/acceptance-matrix-contract.test.ts`:
  unique IDs, exact source slices, reversible correspondence, all family coverage,
  string-valued meanings, explicit rejection reasons, bounded alternatives, required
  interpretation without a default, repeated UTF-16 ranges and authority coverage.

Verification:
- Baseline `npm run build` before contract edits → PASS.
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  → PASS, 2 files / 8 tests (5 data-contract tests, 3 diagnostic characterizations).
- `npm run build` after contract edits → PASS.
- `openspec validate resolve-numeric-acoustic-references --strict` → PASS.
- `git diff --check` → PASS.

An optional `tsx -e` corpus-count report failed before application execution
because its IPC socket was denied by the sandbox (`listen EPERM` in `/tmp/tsx-1000`).
It is not required proof and was abandoned; no numeric count is inferred from it.
The required Vitest data checks and build completed successfully.

Ledger delta: existing ICL-2/4 acceptance inventory progressed, no status change,
closure or new dependency. Actual parser/resolver/candidate behavior remains owned
by Section 2. Task 1.3 complete.

## Section 1 boundary assessment

Progress: 3/30 overall, 3/11 in Phase 1. Section 1 complete; Section 2 has not
started. User-approved correction preserves all task IDs and phase boundaries.

Current session has loaded complete change specs/design, ledger/schema protocols,
legacy/current caption and acoustic contracts and the new corpus. No platform
context meter is available; no percentage is asserted. Next section has eight
tasks covering parser, resolver, legacy/current wiring, table-wide compatibility,
reading generation, mapped plans and empirical pinned-worker candidate evaluation,
followed by full tests/build. It has substantially more runtime and empirical
risk than Section 1.

Recommendation: write a mid-phase handoff and resume in a fresh session. The
contract inventory, approval and task evidence are durable; exact next task is
2.1, test directory and build command are fixed, and all runtime obligations
retain named owners. Reorientation cost is modest relative to the next section's
workload. The user chose `ok create the handoff`; the handoff verification below
records this choice and replaces the pending checkpoint.

## Section 1 handoff verification

User choice: `ok create the handoff`, 2026-10-27. Write the incomplete Phase 1
handoff and stop before classifying or implementing task 2.1.

Fresh checks:
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  → PASS, 2 files / 8 tests. Diagnostic/data-contract evidence only.
- `openspec validate resolve-numeric-acoustic-references --strict` → PASS.
- `git diff --check` → PASS.
- Targeted Python ledger reconciliation → PASS: all 55 unique index IDs counted;
  linked PIL-45/49/48/54/55 index, active block and local statuses agree; archive
  exists. The first audit script's multiline header matcher was corrected before
  the successful audit; no ledger status changed to address that script error.
- Python pre-promotion audit → PASS: 57 file/anchor links, single incomplete-phase
  marker pair, exact branch, 3 checked / 27 pending tasks, next task 2.1 and build
  continuity verified; temporary sibling atomically promoted to `handoff.md`.
- After promotion, strict OpenSpec validation and `git diff --check` → PASS.

Project counts: 4 Open / 3 In progress / 3 Deferred / 45 Closed. Local counts:
2 Open / 4 In progress. No Closed/Deferred transitions. No unrelated Deferred
record is relied on: PIL-6 is agent handoff wiring, PIL-36 video intake and PIL-37
source screenshot intake, all outside this numeric scope.

Build continuity: `npm run build`, selected in the approved interface/scope and
passed before and after task 1.3's contract changes. No code changed since that
pass. This handoff is not the Phase 1 full-suite/build/integration gate; task 2.8
still owns that gate. No runtime production file, WAV, raw timing, operator
project or historical package was changed. No smoke server/artifact cleanup is
pending. There was no prior handoff to archive.
