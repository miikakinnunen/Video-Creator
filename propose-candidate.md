---
name: openspec-propose
description: Propose a new change with all artifacts generated in one step. Use
  when the user wants to quickly describe what they want to build and get a complete
  proposal with design, specs, and tasks ready for implementation. Automatically
  writes a phase plan, consults a project-level integration ledger, seeds a
  change-local integration closure ledger, and audits this change's task set
  against the full public interface of everything it depends on — so capability
  a dependency offers but this change doesn't expose gets recorded as a
  deliberate, owned deferral instead of silently disappearing. Also
  audits any new env vars, credentials, tools, or binaries this change
  introduces for a planned actionable failure message and setup docs.
license: MIT
compatibility: Requires openspec CLI.
disable-model-invocation: true
metadata:
  author: openspec (modified for quality-gated phases + wiring-focused ledger)
  version: "1.5-candidate"
  generatedBy: "1.3.1"
---

If the current conversation already contains this complete `SKILL.md` in an
injected `<skill>` block, treat that block as the required full read and do
not open `SKILL.md` again. This applies only when the block is explicitly
complete and includes a resolvable source path. Continue reading referenced
resources when instructed below, resolving relative paths from the declared
`SKILL.md` source directory. If the injected block is missing, incomplete, or
lacks a resolvable source path, read `SKILL.md` from disk normally.

Propose a new change — create the change and generate all artifacts in one
step, including a phase plan and both integration ledgers.

The canonical record/status schema shared with `openspec-apply-change` lives at
`~/project-skills/.claude/shared/ledger-schema.md`. Propose-specific procedure — when to seed
records, and the two audits run before any code exists — lives in
`references/integration-ledgers.md`. Read both in full at Step 5e, the
first time you reach it this session.

Artifacts created/updated:
- proposal.md (what & why)
- design.md (how)
- specs/ (behaviour scenarios)
- tasks.md (implementation steps + phase plan block + change-local
  integration closure ledger)
- planning/integration-ledger.md by default, unless the project already
  uses an equivalent path

When ready to implement, run /opsx:apply

---

**Input**: A change name (kebab-case) or a description of what to build.

**Steps**

1. **If no clear input provided, ask what they want to build**

   Use the **AskUserQuestion tool** (open-ended) to ask what to build or
   fix. Derive a kebab-case name; normalize and say so if it violates CLI
   naming rules (must start with a letter). Do NOT proceed without
   understanding what the user wants to build.

2. **Create the change directory**
   ```bash
   openspec new change "<name>"
   ```
   This creates a scaffolded change at `openspec/changes/<name>/` with
   `.openspec.yaml`.

3. **Get the artifact build order**
   ```bash
   openspec status --change "<name>" --json
   ```
   Parse the JSON to get:
   - `applyRequires`: artifact IDs needed before implementation
   - `artifacts`: list of all artifacts with status and dependencies

4. **Triage spec context, then create artifacts in sequence until
   apply-ready**

   **Before starting the loop**, run a cheap spec index pass:

   - List spec folders under `openspec/specs/`.
   - Read only filenames, top-level titles, `## Purpose`, and requirement
     headings first. Prefer commands that avoid full bodies, such as
     listing `openspec/specs/*/spec.md` and grepping `^(#|## Purpose|###
     Requirement:)`.
   - Estimate size with line counts. Use this estimate only to decide how
     cautious to be; do not use folder count alone as permission to read
     everything.

   Then choose a read strategy:

   - **Tiny library:** If the entire spec library is genuinely small
     (roughly ≤ 1,500 total lines or clearly below the current task's
     inherent context cost), reading all specs is acceptable. This is a
     token-cost exception, not the default.

   - **Normal/default path:** Read specs in targeted passes:

     1. **Primary match pass.** Read the specs whose names, purpose, or
        requirement headings directly overlap the requested change. For
        shell/UI/API bugs, this usually means the shell spec plus the
        domain service specs that own the underlying behavior; for a
        service-only change, this usually means that service's spec plus
        immediate upstream/downstream contracts.
     2. **Dependency pass.** Read every spec named by formal
        `blocked-by`, explicit roadmap dependency, design dependency, or
        obvious public interface dependency. This is separate from the
        Step 5e audit: here you read only what is needed to write
        proposal/design/specs; Step 5e later performs the full interface
        closure accounting.
     3. **Contradiction pass.** Skim the remaining spec index for
        requirements that could plausibly contradict or duplicate the
        change. Read a remaining spec in full only when the index gives a
        concrete reason to suspect overlap.

   Entry-point guidance:

   - **A roadmap slice was referenced** (e.g.
     `@planning/**/roadmap/NN-*.md`) — strip numeric prefixes before
     comparing roadmap names to spec/change names. Read the matching
     capability specs and declared dependency specs first. Then do the
     contradiction pass for sibling-slice overlap not covered by declared
     dependencies.
   - **An issue file was referenced** (e.g. `@planning/issues/*.md`) —
     expect a current spec to overlap. Match issue keywords against spec
     names, purposes, and requirement headings; read the likely capability
     specs in full before concluding the issue is unspeced.
   - **Only session context or a raw description was given** — derive 3-8
     concrete nouns/verbs from the description and match them against the
     spec index. Read the highest-confidence matches first. If no match is
     found, broaden once with synonyms before deciding the change introduces
     a new capability.

   Stop reading when you can answer these questions with confidence:

   - Which capability names are new vs modified?
   - Which existing requirements must be copied under `MODIFIED` rather
     than represented as `ADDED`?
   - Which upstream/downstream contracts constrain the design?
   - Is there any plausible contradiction or duplicate requirement?

   If confidence is still low after targeted passes, broaden deliberately:
   read the next most relevant spec(s), explain the uncertainty in a brief
   working update, and only read the whole library as a last resort.

   Either way, this is context that should inform every artifact you
   write below — it's what lets design.md build on existing architecture
   instead of reinventing it, and what lets the delta spec correctly
   classify something as MODIFIED rather than ADDED. If something
   contradicts or duplicates settled spec behavior, flag it to the user
   rather than silently proceeding.

   Use the **TodoWrite tool** to track progress. Loop through artifacts in
   dependency order:

   a. For each `ready` artifact: get instructions via
      `openspec instructions <artifact-id> --change "<name>" --json`. The
      instructions JSON includes:
      - `context`: project background — constraints for you, do NOT include
        in output
      - `rules`: artifact-specific rules — constraints for you, do NOT
        include in output
      - `template`: structure to use for the output file
      - `instruction`: schema-specific guidance for this artifact type
      - `outputPath`: where to write the artifact
      - `dependencies`: completed artifacts to read for context

      Read completed dependency files for context, on top of the matched
      spec context if you read any above. Create the artifact
      using `template` as structure. Apply `context`/`rules` as
      constraints — never copy them into the output. Show "Created
      `<artifact-id>`".

   b. Continue until every `applyRequires` ID is `status: "done"`
      (re-check via `openspec status` after each artifact).

   c. If an artifact needs user input, use **AskUserQuestion**, then
      continue.

---

5. **Phase planning and integration ledgers**

   After all artifacts exist, read tasks.md in full — this is the best
   moment to plan phases and audit wiring, since you have the whole
   proposal/design/specs in view and this context won't be available again
   at apply time.

   **5a — Estimate implementation load per top-level section** (lines matching
   `## \d+\.`): **Light** (type/export changes, focused fixtures, command
   wiring, verification), **Medium** (one service operation, persistence
   path, parser/serializer, entry point with several cases), **Heavy**
   (broad domain logic, many scenarios, cross-module state, recovery/error
   behavior, end-to-end integration). Weigh task count *and* complexity.

   Treat these as separate load multipliers even when task count is small:

   - public schema/version changes or legacy migration;
   - transactional persistence, rollback, or previous-valid preservation;
   - a new stateful domain with several readiness/failure states;
   - external process/file/network adapters and path or security validation;
   - cross-module runtime wiring or mutation of a canonical real fixture.

   Two sections labeled Heavy are not presumed to fit one phase merely
   because their interfaces are related.

   **5b — Assess both cohesion and independent verifiability between adjacent
   sections.** Cohesion alone is not a reason to combine phases.

   - **Strong cohesion:** the later section directly completes the same atomic
     behavior or risk center. Normally keep it together; split only when both
     sides have truthful green gates and the reduced implementation load is
     worth the extra handoff and repeated context reads.
   - **Moderate cohesion:** the later section consumes a stable contract from
     the earlier section. Treat this as a candidate boundary, then merge it
     back when both sides still share the same working set and risk center.
   - **Weak cohesion:** the later section is wiring, a real fixture migration,
     documentation/verification, or another behavior family. Split unless it
     is light closure work for the same phase.

   For every candidate boundary, answer:

   1. What stable artifact, schema, public interface, or tested behavior exists
      at the end of the earlier phase?
   2. Can build and focused tests be green without placeholder behavior or
      misleading readiness?
   3. Can a fresh agent identify exactly what the next phase consumes without
      reconstructing unsettled decisions?

   If all three answers are yes, the boundary is safe even when the sections
   are strongly related; the merge-back audit still decides whether the split
   provides enough value to keep.

   **5c — Decide phase count.** Choose the smallest number only *after*
   protecting implementation quality and handoff clarity:
   **Single phase** (one bounded risk center, few public-surface decisions,
   and enough headroom for one focused TDD pass — don't split just because
   there are many sections). **Two phases** (two risk centers or one clean
   producer/consumer boundary where the handoff removes more context than it
   repeats). **Three+** (multiple distinct risk centers or any proposed phase
   would contain too much design/debugging load to finish with a trustworthy
   green gate).

   Plan around **primary risk centers**, not section count or Heavy labels. A
   primary risk center is the main source of design/debugging load in a phase,
   such as one schema migration family, one stateful persistence model, one
   external/transactional adapter boundary, one runtime integration, or one
   canonical data migration.

   Apply these balanced defaults:

   - Target one primary risk center per phase, plus directly completing tests,
     adapters, wiring, or documentation that use the same working set.
   - Treat **Heavy** as a split-review signal, not an automatic phase boundary.
     Keep adjacent Heavy sections together when they share the same risk
     center, contracts, fixtures, and completion gate.
   - Split when adjacent sections introduce different primary risk centers and
     the earlier section can end with a stable, independently tested contract.
   - Keep work together when a split would hand off partial transactional
     behavior, require immediate redesign of the earlier contract, duplicate
     most context reconstruction, or leave a falsely-ready intermediate state.
   - Leave meaningful headroom for test failures, debugging, and decision
     capture. Do not pack a phase merely because its happy-path tasks look
     short.
   - Do not pre-split solely to guard against uncertain context growth when the
     apply workflow can create an emergency mid-phase handoff. Proposal phases
     are semantic quality gates; apply-time breaks are the context-pressure
     safety valve.

   After drafting phases, run a **merge-back audit** over every adjacent pair:

   1. Do they operate on the same primary risk center and working set?
   2. Would one agent reuse most of the same contracts, fixtures, and tests?
   3. Can the combined phase still finish with headroom and one truthful green
      completion gate?
   4. Would separating them add repeated skill/artifact reads or a handoff that
      carries more context than it removes?

   If all four are yes, merge them. Keep them split when they have distinct
   risk centers, a clean producer/consumer boundary, or independent failure
   modes substantial enough to deserve separate verification. Do not impose an
   arbitrary maximum phase count or mechanically create one phase per section.

   **5d — Write the phase plan block** at the very top of tasks.md, before
   the first section heading:

   *Single phase:*
   ```markdown
   <!-- PHASE-PLAN sections=N tasks=M -->
   ### Phase Plan
   > Generated at proposal time. Confirm before starting apply.

   **Single phase — all N sections, M tasks**
   Reason: <one sentence — why this fits in one apply run>
   <!-- END-PHASE-PLAN -->
   ```

   *Multiple phases:*
   ```markdown
   <!-- PHASE-PLAN sections=N tasks=M -->
   ### Phase Plan
   > Generated at proposal time. Confirm before starting apply.
   > Re-run propose to regenerate if tasks change significantly.

   Phase 1 — <name> (Sections 1–X · <light|medium|heavy> · A tasks)
     · Section 1: <title> (<n> tasks, <light|medium|heavy>)
     · Section 2: <title> (<n> tasks, <light|medium|heavy>)

   Phase 2 — <name> (Sections X+1–Y · <light|medium|heavy> · B tasks)
     · Section 3: <title> (<n> tasks, <light|medium|heavy>)
     · ...

   Boundary reasoning:
   - Phase 1 → Phase 2: <cohesion type, independently green deliverable,
     and exact contract the next phase consumes>

   Quality rationale:
   - <how each phase stays within one primary risk center with enough headroom,
     and what the merge-back audit combined or intentionally kept separate>
   <!-- END-PHASE-PLAN -->
   ```

   `sections=N tasks=M` must match the actual tasks.md counts at write
   time — apply uses these for staleness detection. Always write this
   block, even for single-phase changes — apply needs to know the plan was
   evaluated, not skipped.

   For every multi-phase plan, make each boundary a phase completion gate.
   The boundary reasoning must identify:

   - the completed tasks/sections and stable public contract;
   - the focused build/tests that can prove the phase independently green;
   - any design decisions or deviations the apply handoff must record;
   - the exact interface or persisted artifact the next phase consumes;
   - why no partial, falsely-ready, or knowingly broken state is handed off.

   If a proposed phase cannot meet that gate, merge it with the section that
   completes the behavior or revise the tasks so it can.

   **5e — Read `~/project-skills/.claude/shared/ledger-schema.md` and `references/integration-
   ledgers.md` in full**, then create
   or consult the project-level ledger (default
   `planning/integration-ledger.md`; use an existing equivalent path if the
   project has one). The ledger is universal across web apps, CLIs,
   backends, libraries, infra, data pipelines, desktop apps — anything with
   runtime wiring or external dependencies.

   Inspect proposal/design/specs and the existing project ledger. Add or
   update `PIL-N` records for anything this change introduces or depends on
   that involves cross-change wiring, configuration, adapters, or
   reachability. New obligations are always `Open` during propose. Do not mark
   them `Closed` or `Deferred`, because neither implementation nor graceful
   deferral has been verified yet.

   **Then run the dependency-surface audit** (full procedure in the
   reference doc): for every change this one is blocked-by, list its full
   stated public interface and compare it against what this change's
   tasks.md actually consumes or exposes. Anything left unexposed must
   become an `Open` planned-deferral record using the ownership-evidence rules
   in the reference. A named later change or concrete trigger goes in `Needed
   by`; candidate owners remain explicitly unconfirmed. If a leftover
   capability has no home anywhere in the roadmap, flag
   this to the user explicitly rather than deciding unilaterally where it
   belongs. This step exists specifically to catch capability a dependency
   offers that this change's own acceptance criteria never asked for —
   don't skip it just because tasks.md looks complete relative to its own
   criteria.

   **Then run the external dependency & configuration audit** (same
   reference doc): for anything in proposal/design/specs that will need an
   env var, credential, local tool, CLI, binary, port, feature flag,
   provider/model selection, database URL, storage bucket, or webhook,
   record whether an actionable failure message and a documented setup
   step are planned. If not, add an `Open` record now rather than leaving it
   to be discovered at apply time. This targets a different failure shape
   than the dependency-surface audit above — a missing local-machine
   prerequisite has no code interface to check against a dependency's
   design doc, so it needs to be asked about directly.

   **5f — Write the change-local integration closure ledger** into
   tasks.md, immediately after the phase plan block and before the first
   task section. Use the record template and status rules from
   `references/integration-ledgers.md`. If no concrete obligations are
   visible after reading proposal/design/specs *and* the dependency-surface
   audit, write the placeholder record from the reference doc — never skip
   the block entirely.

---

6. **Show final status**
   ```bash
   openspec status --change "<name>"
   ```

**Output**

Summarize: change name and location; artifacts created; phase plan (single
or N phases, with reasoning); project ledger path and open/deferred/closed
counts; change-local ledger obligation count or placeholder; any
dependency-surface findings (capabilities left deliberately unexposed, and
their confirmed or unresolved ownership); "All artifacts created! Ready for implementation.";
"Run `/opsx:apply` or ask me to implement to start working on the tasks."

---

**Artifact Creation Guidelines**

- Follow the `instruction` field from `openspec instructions` for each
  artifact type
- Read dependency artifacts for context before creating new ones
- Use `template` as the structure — fill in its sections
- `context` and `rules` are constraints for you, not content for the file
  — never copy `<context>`, `<rules>`, or `<project_context>` into output

**Guardrails**

- Create ALL artifacts needed for implementation (`apply.requires`)
- Always read dependency artifacts before creating a new one
- Triage `openspec/specs/` with an index-first pass before reading full
  spec bodies: list spec names, purpose text, and requirement headings,
  then read only high-confidence matches, declared dependencies, and
  plausible contradiction candidates.
- Do not use spec folder count alone to justify blanket reading. Read all
  specs only when the total library is genuinely tiny by line count or
  targeted passes fail to answer the capability/requirement questions.
- For roadmap slices, strip numeric prefixes, read matching capability and
  declared dependency specs first, then skim the remaining index for
  undeclared sibling overlap. For issue files or raw descriptions, match
  concrete nouns/verbs against spec names, purposes, and requirement
  headings before deciding a new capability is needed.
- Keep scope minimal — avoid feature creep beyond what the roadmap slice or
  user description actually asked for
- If context is critically unclear, ask — but prefer reasonable decisions
  to keep momentum
- If a change with that name already exists, ask if the user wants to
  continue or create new
- Verify each artifact file exists after writing, before proceeding
- Always write the phase plan block — even for single-phase changes
- Plan around one primary risk center per phase; treat Heavy labels as review
  signals rather than automatic boundaries
- Run the merge-back audit after the initial split and combine adjacent phases
  when they share a risk center, working set, tests, and one bounded green gate
- Keep tightly dependent work together when splitting would create partial
  transactions, immediate contract churn, duplicated context, or false readiness
- Let apply's mid-phase break handle underestimated context pressure; do not
  pre-split semantic work solely as a defensive context-window measure
- For every multi-phase boundary, name the independently green deliverable,
  verification gate, next-phase input, and required apply handoff content
- Never end a phase at a placeholder, non-compiling, falsely-ready, or
  deliberately broken intermediate state
- Always create or consult the project integration ledger
- Always write the change-local integration closure ledger — even when it
  only contains the placeholder re-check record
- Always run the dependency-surface audit against every blocking change —
  never let this change expose less of a dependency's interface without an
  explicit `Open` planned-deferral record and supported ownership evidence;
  apply converts it to `Deferred` only after graceful behavior is verified
- Always run the external dependency & configuration audit for anything
  needing a new env var, credential, tool, or binary — never leave a
  config dependency without a planned actionable failure message and a
  documented setup step
- Never mark any new ledger obligation `Closed` or `Deferred` during propose;
  seed planned deferrals as `Open` until apply verifies graceful behavior
- Never omit the phase planning or ledger steps regardless of change size
