Yes—status-based organization would help, but I would go slightly further than sections in one file.

The best structure is:

- Keep `planning/integration-ledger.md` as the active ledger.
- Move detailed `Closed` and `Not applicable` records into an archive file.
- Retain a compact index of every PIL ID in the active ledger.

For example:

```markdown
# Integration Ledger

## Record Index

| ID | Status | Domain | Needed by | Location |
|---|---|---|---|---|
| PIL-1 | Closed | Source discovery | — | archive |
| PIL-11 | Deferred | Render package | render-package-handoff-lifecycle | active |
| PIL-12 | In progress | Visual state | Issue 6 | active |
| PIL-13 | Open | Video-script output | New editorial bundles | active |

## In Progress

<full PIL-12 block>

## Open

<full PIL-13 block>

## Deferred

<full PIL-11 block>
```

Then:

```text
planning/integration-ledger-closed.md
```

would contain the full PIL-1 through PIL-10 histories.

Why this is better than sections alone:

- Sections only work if the agent obeys targeted-reading instructions. An agent may still run `cat planning/integration-ledger.md` and load everything.
- A separate archive makes accidental loading of large historical evidence much less likely.
- The compact index still lets the agent verify that PIL IDs exist and see their current dispositions without reading the archived details.
- Closed records keep their stable IDs and verification history; they are moved, not deleted.
- The active ledger remains focused on what could still prevent something from working.

I would not instruct the agent to read every Deferred record fully. Deferred records can also be unrelated. The startup protocol should be:

1. Read the complete active-ledger index.
2. Read all `Open` and `In progress` blocks relevant to the current change or its consumed capabilities.
3. Read a `Deferred` block only when:
   - its `Needed by` names the current or next phase;
   - the current ICL links to it;
   - the change consumes its graceful-unavailability boundary.
4. Do not read archived `Closed` records unless:
   - a current ICL links to one;
   - its verification is being relied upon as a dependency;
   - the final audit requires revalidating its closure claim;
   - a discrepancy makes the history relevant.

One important operational rule would be needed when closing records:

```text
When a PIL becomes Closed or Not applicable:
1. Move its complete block to the archive.
2. Update its index row in the active ledger.
3. Preserve the PIL ID.
4. Keep every ICL link unchanged.
```

I would also avoid manually maintained status totals in the file. Counts should be calculated by scanning the active ledger and archive, or by a small deterministic helper script. Otherwise moving records creates another source of stale metadata.

Estimated impact:

- Ledger-specific context: 60–80% lower in a project like this one.
- Total apply context: perhaps 10–20% lower.
- Risk: low, provided the index is authoritative and archived records remain available on demand.

If you prefer to avoid introducing another file, status sections in the same ledger are still worthwhile and can approach the same efficiency—but only when the skill explicitly says to inventory headings and extract selected blocks rather than read the whole file. Structurally separating closed history is more reliable.