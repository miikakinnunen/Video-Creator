# Reusable OpenSpec apply-state and ledger validator

Status: implementation idea, not an implemented tool. This document is a handoff
for an agent that may build it later. Writing this proposal does not change the
apply skill, its approvals, or the ledger schema.

## Purpose and motivation

Build a reusable, read-only command that checks the structural consistency of
an OpenSpec change's tasks, current handoff, evidence references and integration
ledgers. Ship it alongside `openspec-apply-change`, so every apply run can invoke
the same validator instead of writing temporary validation scripts.

During `fix-caption-display-allocation`, the agent repeatedly wrote scripts to
check Markdown targets, task counts, active handoff markers and ledger links.
The final handoff check covered 118 file/anchor references. No missing ledger
record blocked that run, but these repeated checks were manual work and easy to
implement inconsistently. The validator would make them predictable and reusable.

One script should work across changes and repositories that follow the shared
schema. Change names, paths, task IDs, phase boundaries and ledger IDs are input
data. They must not be hard-coded. Update the validator when supported schema
or Markdown conventions change, rather than for each new change.

The expected benefit is reliability and modest recurring bookkeeping savings.
Earlier discussion estimated roughly 5–10% less agent work in this particular
run, but that was unmeasured and is not a benchmark or acceptance criterion.
Test/build execution and substantive integration review still dominate the work.

## Scope boundary: structural checks, not approval of the implementation

The command can establish that an evidence link exists and resolves. It cannot
establish that the cited test actually ran, that it proves the claimed behavior,
or that a service is reachable in production. A Closed record with a valid link
can still contain an unsupported closure claim.

Therefore, successful output must say **structural validation passed**, not
"implementation verified" or "integration closure proved". The agent still
reviews evidence, code, dependency exposure, graceful behavior and ownership
under the skill's normal protocols.

The first version must not:

- Run tests, builds, runtime commands or commands mentioned inside Markdown.
- Change checkboxes, statuses, ownership, evidence, handoffs or archives.
- Approve closure, deferral, phase continuation or implementation completion.
- Fetch web links, search conversations, use an LLM, or require a server/database.
- Automatically repair or migrate legacy inline task files.

## Sources of truth to inspect before implementation

Use the actual installed skill and shared contract, not this idea document, to
resolve any disagreement. In the session that produced this proposal, the
relevant sources were:

- `/home/miika/project-skills/.claude/shared/ledger-schema.md`
- `/home/miika/project-skills/.claude/skills/openspec-apply-change/SKILL.md`
- That skill's `references/state-and-evidence.md`, `integration-ledgers.md`,
  `session-orientation.md`, `phase-handoff.md` and `closure-gates.md`.

Those are machine-specific locations. Installation should locate the shared
schema using the skill's resolution rules or accept an explicit path. Do not
copy the normative schema into another Markdown file that can silently diverge.
Do not attempt to turn all English policy text into executable rules. Implement
a documented, versioned subset of structural rules with tests.

The current separated layout is:

```text
<project-root>/
  planning/integration-ledger.md          # authoritative all-ID index + active records
  planning/integration-ledger-closed.md   # archived Closed/Not applicable records
  <CLI-resolved-change-root>/
    <CLI-resolved-task-artifact>          # commonly tasks.md; do not assume its name
    handoff.md                           # one current checkpoint/completion notice
    integration-ledger.md                # current local ICL records
    evidence/phase-N.md                   # task proof, audits and historical handoffs
```

Evidence can also live in existing audit/proof files. Do not require all proof
to be moved into `evidence/phase-N.md` merely to satisfy this tool.

## Proposed command interface

These are proposed interfaces, not commands already available:

```bash
python3 <skill-root>/scripts/validate-state.py \
  --project-root /path/to/project \
  --change fix-caption-display-allocation

# Explicit mode for custom layouts, fixtures and offline operation:
python3 <skill-root>/scripts/validate-state.py \
  --project-root /path/to/project \
  --change-root /path/to/change \
  --tasks-file /path/to/change/custom-tasks.md \
  --format json
```

In name-based mode, call `openspec status --change <name> --json` through an argv
array and use its resolved `changeRoot` and task artifact path. Run it with the
specified project root as cwd. Do not assemble a shell command from the name.
If the CLI is unavailable or its response shape is unsupported, explain the
problem and recommend explicit-path mode; do not guess a different change.

Optional flags can select the schema location and an alternate candidate
handoff. Candidate validation is useful before replacing the current handoff:

```bash
python3 <skill-root>/scripts/validate-state.py \
  --project-root /path/to/project --change-root /path/to/change \
  --tasks-file /path/to/change/tasks.md \
  --handoff-file /path/to/change/handoff.md.tmp
```

In that mode, the candidate is the selected current handoff for this validation.
The still-existing old `handoff.md` is not a duplicate active checkpoint. Never
promote the candidate automatically. Explicitly passing the candidate also avoids
assuming a universal temporary filename convention.

## Required checks

### 1. Resolve and parse the authoritative inputs

Resolve paths once, then build internal models for tasks, phase plan, current
handoff, project index, project records and local records. Retain source file and
line numbers on every parsed item so diagnostics can point to the exact problem.

An absent handoff is valid on a fresh change. Missing required ledgers or task
artifacts should be reported, not silently created. If only legacy inline state
exists, identify it and report that migration is required before these separated
layout checks can be complete. Unsupported input must not receive a clean bill
of health.

### 2. Local Markdown references

For supported Markdown links in the selected change documents, local ledgers
and relevant project-record links:

- Resolve relative paths from the containing file, not cwd or the change root.
- Check that the target file/directory exists. Validate fragments on Markdown
  targets against headings or supported explicit HTML anchors.
- Support same-file fragments, nested relative paths, percent-encoded paths,
  angle-bracket destinations with spaces, and ordinary local absolute paths.
- Ignore example links inside fenced code. Do not treat inline-code examples of
  paths or IDs as actual links. Skip external schemes without making network calls.
- Use a tested heading-anchor implementation for the documented Markdown dialect.
  Handle inline formatting, punctuation, Unicode and duplicate heading suffixes.
  Explicit `<a id="task-1-3"></a>` anchors are particularly useful for stable
  evidence links. A naive punctuation-stripping regex is not enough.
- Recognize supported reference-style links, or explicitly report them as
  unsupported until implemented; do not silently count them as validated.

Do not recursively crawl every document linked from a capability spec. Validate
links originating in a defined set of current state/evidence files and selected
project records, plus the destination anchors. Read destination content as needed
to index anchors; use a cache to avoid rereading it for every link.

Apply the schema's archive fallback exactly: if the referenced active
`openspec/changes/<name>/` directory is absent, look for exactly one
`openspec/changes/archive/YYYY-MM-DD-<exact-name>/` and resolve the same member and
anchor there. Report the recovery and resolved target. Do not fallback when the
active directory exists but its member is missing. Zero or multiple archive
matches remain unresolved. Recovery does not prove the evidence is current.

Historical evidence is still linkable, but it must not choose the current resume
point. Preserve the schema's special treatment of byte-preserving legacy snapshots:
raw snapshot links can retain their original base directory. Until that provenance
is machine-readable, identify the snapshot as requiring manual/base-path review
rather than reporting every relative link as a normal current-file error.

### 3. Tasks and phase progress

Parse task checkboxes and their actual task IDs, ignoring fenced examples. Detect
duplicate task IDs. Count total/completed/pending tasks and tasks by section.

Where phase boundaries and handoff counts are unambiguously expressed in the
supported templates, compare reported progress with those actual counts. Confirm
that a named next task exists and is pending, and that a named last-completed task
is checked. A completed-phase handoff must refer to completed tasks in that phase.

Do not require the phase-plan's original `tasks=M` to equal the *remaining* task
count during resume. It is the original plan size; the skill's fresh-start check
is a different operation. Do not infer phase membership by evenly dividing tasks
or treating section numbers as phase numbers. If a prose phase plan cannot be
parsed reliably, report the phase-specific checks as unsupported/manual review.
Total task and explicit next-task checks can still run.

An all-checked task list can coexist with an old mid-phase handoff before the
skill's `all_done` final audit. Report this as a stale-checkpoint warning requiring
the final audit, not a reason to resume old implementation or claim completion.

### 4. Current handoff authority

Recognize the current skill markers outside fenced code:

- `<!-- PHASE-HANDOFF:N -->` / matching end marker.
- `<!-- MID-PHASE-HANDOFF:N -->` / matching end marker.

Reject multiple active markers, unmatched markers and inconsistent phase numbers
in the selected handoff. Historical copies in evidence, `HISTORICAL-*` markers
and code examples never establish authority. Do not select by modification time
or highest phase number. Recognize the skill's final "Implementation verified"
notice as a separate supported form; it does not require a phase marker.

For a handoff, check required structural fields such as build-check state,
progress and evidence/context references. The build field may contain an exact
command, a linked approved skip, or the protocol's explicit not-yet-selected
state where allowed. Do not execute it or infer user approval from prose.
Build-command continuity with an earlier checkpoint can be checked only when
that predecessor is explicitly identified; otherwise leave that review to the agent.

### 5. Project ledger index and archive

The project index is authoritative for all PIL IDs. Check:

- IDs are unique in the index and in full records across active/archive files.
- Every indexed ID has exactly one full record and every full record is indexed.
- Index and record agree on ID, status, title, owner field and location, allowing
  only documented formatting/whitespace normalization.
- `Open`, `In progress`, `Deferred` records are active; `Closed` and
  `Not applicable` records are archived.
- Record fields required by the schema are present, with valid status values.
- Project status counts come from the index; local counts come from actual local
  record status fields, not arbitrary `Status:` lines in quoted history.

Parse record blocks using their headers and heading boundaries, excluding fenced
examples. This matters because local records currently use headings such as
`#### ICL-1: ...`, followed later by non-record audit sections.

For normal change validation, inspect the complete index and relevant full records.
Use an archive header/record-location index to locate required blocks without
printing or handing the agent the whole archive. A deeper whole-project ledger
check can inspect all records and should be labeled explicitly. Report what was
and was not checked; do not claim whole-project integrity from a relevant-record
subset. Current-operation counts still come from the authoritative index.

### 6. Local ICL records and project cross-links

Check unique local ICL IDs, required fields and each `Project row: PIL-N` against
the project index. Honor explicit `Project row: none` where allowed.

If a project record supplies a `Change record` backlink, resolve its file/anchor,
confirm it identifies a real local record, and confirm that record points back to
the same PIL ID. Do not demand a distinct backlink for every local ICL: multiple
local obligations can legitimately share one aggregate project record.

**Do not require project and local statuses to be identical.** In this run,
ICL-1 became Closed while ICL-2/3 remained Open; all three referred to PIL-31,
which correctly remained In progress. Index/full-project-record agreement is
mandatory; equality between an aggregate project record and each local child is
not. A suspicious combination, such as an aggregate Closed project record linked
to active local obligations, merits a diagnostic/manual review without automatic
status changes or guessed ownership relationships across other changes.

### 7. Evidence and ownership structure

Closed/Deferred records need nonempty verification content under the current
schema. Check that cited local evidence files/anchors resolve. The apply workflow
expects durable, subject-specific proof references; a `/tmp` raw-log path alone
must not be reported as sufficient durable evidence.

Deferred records require a nonempty named owner or concrete trigger in `Needed by`.
Catch obvious placeholders such as empty text, `—`, `later` or `TBD`, but do not
pretend a heuristic can determine whether an arbitrary English trigger is specific
enough. Report uncertain cases for manual review. Likewise, text mentioning a
passing command is not proof it was run.

Do not require every record to cite `evidence/phase-N.md`: older authoritative
proof files and archived-change evidence are valid. Do not impose an evidence
format absent from the current schema without an explicit schema/skill update.

## Implementation approach

Start with one Python 3 script using the standard library, plus fixture-based
unit tests. No Python dependencies should be necessary for a deliberately bounded
set of Markdown conventions. If reliable parsing of the real corpus requires a
Markdown library, evaluate that explicitly instead of growing fragile regexes
while claiming arbitrary Markdown support.

Suggested package layout:

```text
openspec-apply-change/
  scripts/validate-state.py
  tests/test_validate_state.py
  tests/fixtures/...
```

Keep the script internally separated into discovery, Markdown scanning, task/
handoff parsing, ledger parsing, relational checks, and output formatting.
A small set of data classes and pure checking functions should be sufficient.
Split into modules later if it materially improves clarity. There is no need
for a service or database.

Use a fence-aware scanner and source-line tracking first. Build models before
checking relationships; avoid repeatedly searching raw Markdown with unrelated
regexes. Cache parsed documents and heading maps. Keep diagnostics deterministic
and deduplicate repeated references without losing the locations that need fixing.

Each rule should have a stable diagnostic code, severity, source path/line,
message, optional target/resolved path, and a concrete recovery hint. For example:

```text
ERROR REF_ANCHOR_MISSING handoff.md:18
  evidence/phase-1.md#task-2-3 has no matching anchor.
  Correct the link or restore the referenced evidence section.

ERROR PIL_INDEX_STATUS_MISMATCH planning/integration-ledger.md:42
  PIL-31 index says Closed; its active record says In progress.

WARNING LEGACY_LAYOUT_UNSUPPORTED tasks.md:88
  Inline handoff/ledger state requires the skill's migration protocol.
```

Provide human output by default and machine-readable JSON on request. Suggested
exit codes: `0` = supported structural checks passed without review-required
findings; `1` = structural errors; `2` = invocation/tool/parse failure or incomplete
validation due to unsupported required structure. Non-blocking informational
notices, such as successful archive fallback, need not fail a run. Include a
summary of checked/skipped/manual-review rules; never hide incomplete validation
behind a plain green result. Output format and supported rules need an explicit
validator version so consumers can handle future changes.

## Testing and acceptance

Use small synthetic project/change trees in temporary directories. Assert expected
diagnostics and locations rather than mirroring parser implementation. Include:

- A valid fresh change without a handoff, a valid incomplete checkpoint, a valid
  completed-phase handoff, and a final completion notice.
- Broken files/anchors, explicit anchors, duplicate headings, Unicode/formatting,
  encoded/spaced paths, same-file fragments, and fenced examples that are ignored.
- Valid nested relative references from evidence and project-ledger locations.
- Unique archive fallback, ambiguous fallback, and an active directory with a
  missing member that must not fall back.
- Task count/next-task mismatches, duplicate task IDs, and an unsupported prose
  phase plan that cannot silently pass phase-specific checks.
- Historical handoffs in evidence that do not become active; multiple current
  markers that do fail; candidate-handoff validation while the old file still exists.
- Missing/duplicate PIL records, wrong archive placement, mismatched index fields,
  missing local PIL targets and broken backlinks.
- The valid many-to-one case: Closed ICL-1 plus Open ICL-2/3 linked to In progress
  PIL-31. This case is essential to prevent a misleading "status agreement" rule.
- Deferred placeholders, empty verification, and evidence stored outside phase
  files. Unsupported legacy snapshots are identified rather than auto-rewritten.
- No mutation: hash fixture files before/after every validation command.
- Stable JSON diagnostics and exit codes; unavailable CLI succeeds via explicit
  paths when all required inputs are supplied.

Then run the validator read-only against real changes, including
`fix-caption-display-allocation` and at least one archived or differently phased
change. Resolve false positives before making it a required skill checkpoint.
A new ordinary change should require no script edits.

## Rollout and deliberately postponed work

1. Implement explicit-path mode, record/link parsing and core structural checks.
2. Add realistic fixtures and verify the many-to-one and historical-state cases.
3. Add OpenSpec CLI discovery and candidate-handoff validation.
4. Trial it against existing changes and document unsupported cases precisely.
5. Integrate one documented command into apply startup, handoff preparation and
   phase/final structural checks. Update the skill deliberately; do not replace
   its substantive evidence/closure review or introduce new approval requirements.

Defer automatic fixes, legacy migration, arbitrary Markdown compatibility and
machine-readable replacements for all handoff prose. Those are separate scope
choices. Structured progress metadata could make future checks simpler, but it
would require an explicit shared skill/schema convention; do not sneak one in
as a prerequisite for the first validator.

The intended first deliverable is a small reusable command with honest coverage,
clear errors and strong fixtures. The earlier rough estimate was about a day for
a useful initial subset and another day or two for hardening. Full Markdown,
legacy compatibility and automatic repairs would be a substantially larger task.
