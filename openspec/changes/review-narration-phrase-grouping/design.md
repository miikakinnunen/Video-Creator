## Context

The scanner in `src/shared/numeric-speech.ts` groups adjacent numeric pieces before interpreting them. It groups “first seven” and “fifty-two seven,” and excludes “a” from “a hundred and eight.” The existing review validator recognizes a limited set of rejected phrases. An unsupported range outside that set gets a disabled form and cannot reach synthesis.

The current new-synthesis decision binding in `src/narration/numeric-speech-service.ts` includes the script approval identity, entire section text, expression ID and range. The current reader in `numeric-speech-runtime.ts` requires a current script approval. Book of Enoch's saved history includes separate approvals for versions 1, 3 and 4 and repeated “point” reviews. These bindings explain why a new approval or unrelated section edit can make a still-correct decision disappear from the active set. The reported requirement to approve all three editorial tabs between fixes still needs a baseline application reproduction. Keep that distinction in the acceptance evidence.

This builds on the previous [pronunciation review design](../archive/2026-12-08-resolve-narration-pronunciation-blockers/design.md) and its [end-to-end acceptance](../archive/2026-12-08-resolve-narration-pronunciation-blockers/evidence/phase-2.md#task-41). The grouping editor and approval-cycle coverage extend that work.

## Goals / Non-Goals

**Goals**

- Resolve recoverable grouping errors in one Narration review pass. Save all confirmed entries together and allow progress while other entries still need attention.
- Keep current editorial approvals for pronunciation-only changes. When a real edit makes approvals stale, allow reviews to continue against the active draft and finish with one normal pass over the editorial approvals that need renewal.
- Preserve validated earlier new-synthesis decisions through repeat approvals, compatible edits and restart. Keep production tied to the exact approved script and verified recording.

**Non-Goals**

- A change to automatic readings that already succeed, a free-form speech override, or project-specific phrase exceptions.
- Retrospective regrouping of existing recordings, a provider change, or a new editorial editor or approval mechanism.

## Decisions

### Recover rejected grouping in the existing panel

Add **Review phrase** for bounded, eligible rejected ranges. Show sentence context, the selected source span, a server-validated suggestion when one can be established, and controls for moving word boundaries and extending the source span within the sentence. Show what each part means in context and the exact spoken preview. Confirm with **Use wording as written**. Support a count with a numeric modifier, an ordinal selecting the leading members of a count, and a complete cardinal using a contextual article, with reusable grammar rules and examples beyond Book of Enoch.

Keep the current successful parse and interpretation flow. Accept a grouping only when the entire selected span is covered, every part and relationship is validated, and protected values, units, signs, qualifiers, dates, digit sequences, order and negation are preserved. For example, “first seven” describes the leading seven weeks. Treating “first” and “seven” as two unrelated numbers would lose meaning. Reject overlaps with unrelated accepted expressions or saved choices, partial number spans and unsupported interpretations. Allow absorbing an adjacent token only as part of a validated complete phrase. Existing as-written and equivalent-spoken reviews remain available. Link an unresolvable item to its owning linked Storyboard editor when a unique destination exists, or to the Script editing guidance when the scene cannot be determined.

A global parser change would affect previously accepted inputs. Scoped, explicitly confirmed recovery uses the same shared validator with a smaller behavioral change.

### Save a set of reviews independently of editorial approval

Use the active readable script version as the exact write precondition for new-synthesis reviews, including when editorial approval is pending. Reuse narration activation, fresh source and document rechecks, and typed workflow outcomes. Keep active-script preparation separate from the current-approved-source authority used by generation. Restore review access through the canonical workflow projection when a readable script exists, even if a pending upstream approval blocks generation.

The default panel stages several choices, including eligible legacy new-synthesis reviews, and submits the selected set with the script snapshot and expected decision revision. Validate the entire submitted set and write it atomically. Unselected unresolved blockers stay on the list. Return saved state directly, with per-occurrence conflict information and a refresh path that retains unsaved drafts. Save and revoke operate on the exact current occurrence and revision. A stale snapshot, partial storage failure or competing mutation leaves the submitted set unapplied. Existing public single-item callers remain supported. There is one workflow refresh after a successful batch, and a failed refresh reports the saved result separately.

Saving preparation leaves research, script and storyboard approvals untouched, invokes no provider and changes no editorial text. For genuine text edits, queue the blocked occurrences and link to the current editor while leaving the others available in Narration. If the editor currently requires an intermediate approval to save another eligible linked edit, adjust that recovery path so edits can accumulate under the existing version and conflict rules. Guide the operator through the approval stages actually required by the resulting version after edits are saved. Generation remains gated on a current script approval. Explicitly regenerate affected audio where required, with existing downstream freshness checks.

### Preserve decisions and derive current authority independently

Keep historical decisions immutable and replayable under their recorded rules. Derive new-synthesis applicability from project, section lineage, exact reviewed source text, uniquely matched occurrence and interpretation-relevant context. For an unchanged section, verify exact text and range. For an edited section, require a unique unchanged contextual match from the saved source to the current section, then rerun the current validation and check one-to-one ownership against all active choices. Changed scope, competing matches, gone occurrences, conflicts or changed meaning require targeted review. Never match by spelling alone or transfer an earlier choice to a different duplicate. Revocation and supersession follow the logical decision across compatible snapshots, including after reload.

Use this derivation for earlier valid new-synthesis readings, including schema-1 readings and schema-2 reviewed wording such as “point.” Keep historical approval IDs, history hashes and stored bindings intact. When a decision applies to a newly approved source, derive a fresh effective binding from the approved version, current range and validated decision with its original provenance. A read or editorial approval performs no pronunciation-document migration. Existing-audio judgments retain their strict original audio and timing bindings. An approval ID remains part of generation provenance and concurrent-write protection where required, while applicability survives a compatible reapproval.

### Consume the same grouping across generation and measurement

Put the validated complete range, grouping policy and decision identity in the exact display-to-spoken plan. The provider receives unchanged source wording for the reviewed range. Caption reconciliation verifies the complete measured span, including supported digit representations, and publishes approved display wording in JSON, SRT and VTT. Timeline reference construction and verification consume the same audio-bound plan and original measured support. Preserve the word IDs and outer support of inseparable groups. Keep script approval, choice/plan freshness, recognition evidence and independent acoustic/PCM verification in force.

## Risks / Trade-offs

- **A review follows the wrong duplicate.** Require provable one-to-one source correspondence and expose an explicit conflict when proof is insufficient.
- **The operator sees a save succeed and then loses the next action.** Acknowledge the persisted result before refreshing workflow guidance. Separate pending approval from actionable review and preserve drafts through reload or conflict recovery.
- **Caption matching interprets the range differently from synthesis.** Use one validated grouping and versioned provenance through reconciliation and timeline verification. Test changed values, missing units and partial support.
- **Batch reviews repeat long source snapshots.** Reuse the activation store, keep the existing integrity and bounded-storage protections, and verify a long section with multiple decisions, retry and restart.

## Migration Plan

Read existing versioned histories and audio artifacts without rewriting their bytes. Store the new grouped choice and batch metadata in a backward-readable implementation with explicit versioning. Activate current authority only after proving current applicability and the current approval required for generation. Prior versions that cannot read the new format must reject it without overwriting it. Verify adoption using legacy decisions and a Book of Enoch-style fixture, plus a copy of the real project when available.

## Open Questions

- Establish which prior action caused the reported research, script and storyboard approval loop in the default application. The acceptance criteria apply whether the loop started with an editorial edit, an incorrectly invalidating save or a guidance error.
