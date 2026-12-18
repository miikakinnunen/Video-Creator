## Context

The anchored matcher and the persisted proof builder each calculate sentence bounds from the approved range. At an internal boundary, a zero-width range gives both calculations the same start and end index. The matcher then treats the extra measured word as both ends of a sentence. Fixing the bounds exposes a second failure in Book of Enoch. After “Azazel reveals”, one measurement covers “metalworking, weapons,” and interrupts collection of four independently measured anchors.

## Goals and non-goals

- Publish approved caption wording for a verified one-word insertion at a sentence edge and preserve all raw evidence.
- Apply the same decision during explicit generation and cached refresh, with deterministic replay for persisted proofs.
- Keep listening-confirmed removal and independent wording conflicts as follow-up work.

## Decisions

### Give a zero-width span one sentence owner

Use one rule for matching and proof construction under the new policy. An internal boundary or section start belongs to the following sentence. Section end belongs to the preceding sentence. Calculate the complete original measured envelope for that owner and use its available side for anchor selection. The supporting evidence must identify the original sentence boundary and place the extra measurement on the owner's side. A boundary inferred under an existing policy must satisfy that policy's evidence requirements. Section edges must come from the original section. A window seam cannot establish a sentence or section edge.

### Traverse an exact group within the existing anchor limit

Apply the change to a conflict with one extra lexical token occupying one whole measured word. Permit the same-sentence scan to traverse a complete exact group whose tokens share one measurement. It consumes lexical search positions and contributes zero anchors. Keep the four independent exact anchors, full-section placement and uniqueness, positive duration, nonoverlap and protected wording checks. Preserve the existing checks for unrelated conflicts, partial measurements, reviewed wording and numeric groups.

### Record the policy and keep source timing intact

Reuse the existing removal span with an empty approved range and the original word text, IDs, phrase IDs, interval, anchors and measured sentence envelope. The formatter receives the retained approved units. The first retained word at a sentence start uses its own measured start. The removed interval stays in the source audio and raw alignment.

Enable the rule for explicit generation and cached refresh along the existing algorithm 3 and 4 paths. Record an explicit, versioned policy marker when the new rule is needed and replay the recorded rule through the persisted-reader dispatch. Recompute the decision against the bound sources and use the existing proof comparison. Proofs without the marker continue under their historical rules, including windowed proofs. Use existing publication and invalidation behavior for changed timing identities. The change needs no bulk migration.

## Risks and verification

- Matching and proof construction can disagree about ownership or the outer measurements. Exercise internal boundaries and both section ends, and assert the stored proof through restart.
- A group can inflate the anchor count or hide repeated context. Test exact and partial groups, fewer than four independent anchors, repeated placement across the full section, conflicting boundary evidence, unsafe support and protected text.
- Removing the verified conflict may reveal a separate Book of Enoch failure. Run cached refresh on a disposable copy and record the actual result. Use the deterministic fixture to prove publication and downstream consumption independently.
