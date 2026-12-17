## Context

The cached refresh applied the saved Ethiopic decision far enough to expose a different blocker in Book of Enoch's Timeline. The section has 2,904 approved lexical tokens, 2,893 observed lexical tokens and about 914 seconds of measured speech. The dense matcher would allocate 8,407,070 score entries. Its two-million-entry guard rejects the section before assessing the localized caption conflicts. The current diagnostic embeds both complete passages, and its instruction to split the section has no corresponding Narration control.

The current pipeline matches approved text against original measurements, validates replacement spans and saved numeric mappings, then formats captions. Cached refresh and fresh alignment feed the same correspondence logic. Timeline and export consumers require current, source-bound evidence. The completed phrase-grouping change is part of the current code baseline. Its grouped measurements and applicable legacy choices matter in this replay.

## Goals / Non-Goals

**Goals**

- Reuse the current matcher for sections within its existing budget and preserve their existing caption and review outcomes.
- Match longer sections with globally verifiable boundaries, bounded resources and an auditable result that uses original measurements.
- Reuse current alignment and saved reviews through the normal Narration workflow. Report any remaining conflict at the affected passage.

**Non-goals**

- Changes to synthesis or alignment deadlines, the whole-grid limit, editorial section types, review eligibility or caption formatting rules.
- New audio, recognition runs, approval passes or special project settings as prerequisites for cached refresh.
- A guarantee that every long section has sufficient evidence for caption publication.

## Decisions

### Select bounded windows using original evidence

Keep the existing path under the current grid limit. Above the limit, use a section-wide index of exact original lexical sequences to find candidate boundaries. Prefer verified sentence boundaries. Verify a candidate's unique placement across each complete sequence and require a compatible monotonic chain. Repeated context, contradictory ordering or insufficient original support requires further bounded verification or a localized blocker. Corrected words, inferred text or a saved choice alone cannot establish a boundary.

Determine boundaries using the original token and timing representation. Require distinct, ordered measured support at the seam. Keep complete reviewed and numeric groups, original measured words, sentence-break evidence and replacement spans intact. Use original section positions and context for existing uniqueness, anchor and eligibility checks. An internal seam does not create an editorial sentence or a new source segment. Provide enough original context around the core window for those checks and assign each result to one window. If a valid span or anchor envelope would cross a seam, move the seam or evaluate the affected region together within the budget. Reject a partition when that cannot be proven safe.

Use the current correspondence rules for each bounded window. Keep indexes and evidence anchored to the full input so a local-only match cannot make repeated wording unique or duplicate an original word. Validate complete ordered coverage, protection of all original word/phrase identities and exact start/end support before publication. Bound candidate search, work per window, total work across the section and any seam retries. A larger dense grid has quadratic growth and leaves a fixed length ceiling. Paragraph-only splitting cannot establish where the corresponding original audio boundary lies.

### Keep publication and replay source-bound

Use the same dispatcher in current correspondence paths, including cached caption refresh, fresh alignment and current proof validation. Record the windowed policy and sufficient deterministic seam evidence with windowed results. Replay against the same approved text, raw timing, audio and reviewed mappings before accepting the result. Historical proofs replay with their recorded semantics. Existing successful short-section proof and serialization remain on their current path. A read does not rewrite history or activate a new result.

Reassemble one result for the original segment. Current caption publication, source JSON/SRT/VTT export and production timeline consume the result under existing freshness and atomic activation checks. A failed window cannot publish partial current captions or activate a mixed successor. Preserve existing independent acoustic and pacing gates.

### Report the passage the operator can act on

Use the normal Narration blocker panel and actions. A substantive mismatch retains its existing review or scoped regeneration eligibility. An unresolved partition reports the section, the smallest supported interval or bounded excerpt, the reason and the recovery the app supports. A work or boundary failure alone supplies no listening-confirmation authority. Keep missing or stale alignment guidance distinct from a problem that recurs on unchanged inputs.

## Risks / Trade-offs

- A phrase repeated elsewhere can look unique inside a window. Require full-sequence verification before using an anchor or granting a correction.
- A seam can disrupt a reviewed phrase or hide a real conflict. Preserve measured units and their context across the seam and validate the combined result before release.
- Large or repetitive inputs can make partitioning expensive. Bound the total effort and exercise worst-case inputs in verification.
- Removing the length blocker can reveal real recognition or timing issues. Treat the Book of Enoch replay as evidence of progress past the guard. Use a separate deterministic fixture to prove publication and downstream consumption.

## Migration Plan

Existing projects can explicitly refresh from current cached alignment after upgrading. A successful windowed result is a new source caption successor with its own proof. Retain the prior recording, raw recognition, caption history and editorial approvals. Readers that cannot validate a new proof must surface refresh or upgrade guidance. Apply the existing downstream freshness checks when the source caption identity changes.

## Open Questions

Choose the deterministic anchor-search and total-work limits using representative and adversarial fixtures during implementation. Record the measured peak work and runtime for the long fixture and Book of Enoch replay. Decide how much original context each seam needs from the existing anchor and numeric rules.
