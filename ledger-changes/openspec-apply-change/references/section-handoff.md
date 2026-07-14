# Section Continuation and Mid-Phase Handoff — Apply Reference

Read this after completing a top-level section when another section remains in
the current phase.

## Section-continuation protocol (Step 6 boundary 1)

Finish and verify the current section, update its task checkboxes and both
ledgers, then stop before classifying, testing, or implementing the next
section. Keep each task or approved bounded batch intact and within one section.

### Assess the two continuation paths

Assess whether the next section can complete reliably in the current session
without context load degrading reasoning, verification, or output quality.
Show material evidence for all three areas:

1. **Current session load:** use a platform-provided context meter or warning
   when available; never invent a token percentage. Account for loaded code and
   artifacts, command evidence, contract reasoning, ledger state, and unresolved
   investigation.
2. **Next-section workload:** inspect task count and classifications,
   acceptance scenarios, likely modules, major seams, runtime/integration
   obligations, verification breadth, and unresolved design or dependency risk.
3. **Handoff recoverability:** assess whether decisions are verifiable in
   artifacts/code, exact commands and results can be recorded, public surfaces
   and ledger obligations are explicit, the next task is unambiguous, and tacit
   knowledge would be expensive or lossy to reload.

Recommend either **continue this phase in the current session** or **write a
mid-phase handoff and continue in a fresh session**. Compare context-quality
risk against handoff information loss and reorientation cost. When both carry
material risk, recommend the lower-risk path and state the uncertainty.

This checkpoint is user-blocking every time. Ask:
`Continue with the next section in this session, or write a mid-phase handoff
and stop for a fresh session?` Wait for the choice. A continue choice covers
only the next section; repeat the assessment at the following boundary.

**Complete when:** the current section is verified and durable, all three
continuation factors are evidenced, and the user has selected the next action.

## Write the mid-phase handoff

When the user chooses a handoff:

1. Run the smallest focused checks covering every file changed since the last
   completed task verification. Record exact commands and concise results. A
   failure follows the normal failure protocol and blocks the handoff.
2. Reconcile both ledgers. Record status counts and every unresolved obligation
   relevant to the remaining phase. Preserve `Open` and `In progress` status
   honestly for resumption.
3. Record the boundary assessment and user choice, completed and next section,
   progress, last completed and exact next task, test directory, focused
   verification, RED/GREEN evidence, changed public surfaces and decisions,
   required artifacts/evidence, ledger state, unresolved obligations, and
   resume command.
4. Write the block below inline immediately after the last completed task. A
   mid-phase handoff reports focused evidence, not a phase-complete suite/build
   gate or mandatory sweep.
5. Display the incomplete-phase output from `references/output-templates.md`
   and stop before the next section.

```markdown
<!-- MID-PHASE-HANDOFF:N -->
### ↳ Phase N Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section <X> completed · recommendation: <continue/handoff and reason> · user chose: handoff
**Boundary assessment:** <current session load; next-section workload; handoff recoverability>
**Progress:** <overall completed/total> · Phase N: <completed/phase total>
**Completed section:** <section ID and title>
**Next section:** <section ID and title>
**Last completed task:** <task ID and title>
**Next task:** <task ID and title>
**Test directory:** tests/<NN>_<change-name>/

**Focused verification:**
- `<exact command>` → <concise passing result/counts>

**RED/GREEN evidence since previous handoff:**
- <task ID>: RED <observable failure>; GREEN <passing command/result>

**Changed public surfaces and carried decisions:**
- <file path or symbol>: <decision verifiable by reading that file>

**Required artifacts and evidence:**
- <path or artifact>: <why the resumed task needs it>

**Integration ledger state:** <project/change counts; unresolved PIL-N/ICL-N IDs,
status, owner/trigger, and relevance to remaining phase work>
**Unresolved obligations:**
- <specific unfinished proof, wiring, setup, or design obligation; or none>

**Resume:** Clear context → `/opsx:apply <change-name>`
<!-- END-MID-PHASE-HANDOFF:N -->
```

**Complete when:** focused checks pass, durable task and ledger state match the
block, every incomplete obligation is explicit, the block is inline, and the
run stops before the next section.
