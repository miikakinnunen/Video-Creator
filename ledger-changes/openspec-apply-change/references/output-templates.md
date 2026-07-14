# Output Templates — Reference

Read this whenever producing one of these blocks and unsure of the exact
format. Use them verbatim (fill in the placeholders).

## Contents

- During implementation
- Phase completion and full completion
- Incomplete section-boundary handoff
- Issue pause

## During implementation

```
## Implementing: <change-name> (schema: <schema-name>) — Phase N of M

Working on task 3/22 — Phase 1, task 2/6: <task description>
Classification: behavior — changes observable caller behavior.
Completion level: runtime capability.
Spec scenario: GIVEN ... WHEN ... THEN ...
Ledger delta: ICL-2 → In progress.
RED:   Writing failing test...
GREEN: Writing minimal implementation...
✓ Tests passing. Refactoring...
✓ Task 3 complete — marked done in tasks.md

Working on task 4/22 — Phase 1, task 3/6: <task description>
Classification: contract — updates a public import/API surface only.
Completion level: boundary implementation (wiring owner: task 6.2).
Verification: build/type check protects importability; no behavior RED needed.
Skipped-RED risk: if this classification is wrong, <exact check> would fail.
Ledger delta: none.
✓ Build/type check passing.
✓ Task 4 complete — marked done in tasks.md
...
```

## Phase complete (gate passed)

```
## Phase N of M Complete — <change-name>

**Gate:** ✓ <N> tests passing · build clean · branch: <branch-name>
**Progress:** <X>/<total> tasks complete (Phase N: all <Y> tasks done)
**Completed:** Sections <A–B> — <concise titles>
**Handoff:** <clickable tasks.md location>
**Carried risk:** <high-risk obligations requiring user attention, or none>

⚠ Context clear required before next phase.

Clear your context window, then run:
  /opsx:apply <change-name>

The complete decisions, audited ledger counts, and next-phase details are in
the handoff block; the skill will detect it and resume automatically.
```

## Full completion (all phases done)

```
## Implementation Complete — <change-name>

**Change:** <change-name>
**Schema:** <schema-name>
**Phases completed:** N of N
**Progress:** <total>/<total> tasks complete ✓
**Gate:** ✓ full test suite passing · build clean · final integration audit clean
**Integration closure:** <project and change ledgers all closed, or
Deferred items with verified graceful behavior and a named owner/trigger>

All tasks complete! Run /opsx:verify to validate implementation
against specs, then /opsx:archive when satisfied.
```

## Incomplete phase — section-boundary handoff

```
## Phase N of M Paused — Section Boundary Handoff

**Status:** INCOMPLETE — this is not phase completion
**Recommendation:** <continue/handoff and concise reason>
**User choice:** Write a mid-phase handoff and stop for a fresh session
**Progress:** <X>/<total> tasks complete (Phase N: <Y>/<phase total>)
**Completed section:** <section ID and title>
**Next section:** <section ID and title>
**Last completed task:** <task ID and title>
**Next task:** <task ID and title>
**Focused verification:** ✓ <exact commands and concise passing results>
**Integration closure:** <ledger counts and unresolved high-risk IDs>
**Handoff:** <clickable tasks.md location>

Clear the context window, then run:
  /opsx:apply <change-name>

The skill will cross-check the incomplete handoff against code, focused
verification, and ledger state before resuming the same phase.
```

## Pause (issue encountered)

```
## Implementation Paused

**Change:** <change-name>
**Schema:** <schema-name>
**Progress:** <N>/<total> tasks complete (Phase <P>, task <X>/<Y>)

### Issue Encountered
<description of the issue>

**Options:**
1. <option 1>
2. <option 2>
3. Other approach

What would you like to do?
```
