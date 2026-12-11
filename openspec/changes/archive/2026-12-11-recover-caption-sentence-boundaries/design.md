## Context

The caption matcher already locates bounded word substitutions using timed original words and unique context. At a sentence edge it also checks the recognizer's punctuation around the matched sentence. The existing wording review is keyed to a different failure reason, so a sentence-edge punctuation failure can have a playable clip and no eligible review. The domain matcher owns the evidence, and the Narration tab presents the backend's eligibility decision.

In the saved Moon landing diagnostic, the name has measured support at 20.62–20.90 s. The recognizer ends one phrase with “empty sky,” at 22.32 s and begins the next with “one theory” at 22.58 s. The approved text puts a period at that join. This is a useful regression because the exact words around the proposed break and the original recognizer punctuation can be tested independently.

## Goals / Non-Goals

**Goals**

- Recover a supported script sentence break from original measured words during normal and cached caption generation.
- Let operators confirm a specific eligible timed break and wording together, and keep recovery actionable after reload.

**Non-Goals**

- Transcript editing, punctuation normalization across the full transcript, additional alignment inference for cached refresh, or changes to independent scene-cut verification.

## Decisions

1. **Check the break inside reconciliation.** Keep the current path when the measured sentence envelope already verifies. For an otherwise eligible sentence-edge conflict, examine only failing internal script breaks that map to distinct, ordered original measurements. Require two consecutive exact original words on each side of an inferred break, including the immediately adjacent words, with unique ordered placement in both sequences within the existing context window. Require safe measured separation or touching endpoints, and preserve the existing one-sided correction anchors, token/time limits and protected-meaning checks. A pause can contribute context for the operator. The automatic rule uses lexical placement and measured word boundaries. A temporary repunctuation pass would require the same evidence and a second pass through the matcher.
2. **Persist derived evidence with the correction.** Identify the approved break and its original neighbor IDs, timing and anchors. Record how each inferred break was supported and bind it to the approved script, verified recording, raw alignment and policy. Cover both isolated word corrections and replacement spans in matching, replay and validation. Explicit timing generation or cached refresh writes the new policy proof. Earlier proofs are validated under their saved policy. Keep publication on the existing coherent-successor path.
3. **Review one proposed break and wording.** When automatic evidence is insufficient, expose review only if the backend can locate one specific, safe measured candidate from the original alignment and the bounded wording conflict is otherwise reviewable. The candidate must have distinct, ordered original words on either side of the break, with a unique mapping to the approved break. Review may supply the contextual confidence missing from the automatic rule. Ambiguous placement, conflicting break evidence, protected lexical changes and unsupported timing keep ordinary recovery. Show the script and recognition around the break and play a single bounded excerpt spanning the mismatch and both sides of the break. If that cannot fit a verified excerpt, provide ordinary recovery. Playback alone records nothing. Reuse the existing preview and wording-review routes with a typed decision for the combined confirmation. Bind the decision to the candidate, current script approval, segment, WAV and raw timing. Validate again when saving and applying. Explicit cached refresh publishes the decision.
4. **Use existing publication and progression.** Source captions, exports and downstream readers consume the same verified effective wording and timing. A caption break describes where to punctuate the transcript. Production scene cuts still require their existing independent acoustic evidence.

## Risks / Trade-offs

- Repeated or partially measured wording can point to the wrong break. Require a unique mapping and distinct supporting measurements, and keep recovery blocked when either is missing.
- An automatic or accepted correction can change the active caption identity. Exercise reload, exports and downstream freshness through the normal entry points.
- Existing projects may have saved blockers or earlier review records. An explicit cached refresh can evaluate original alignment under the new rules. Read already published captions and previous reviews under their original contracts.

## Migration Plan

Ship automatic recovery through the existing timing routes first, with legacy replay tests. Add listening review in the second phase using the candidate and provenance contract established in the first. Existing published artifacts and approved packages remain readable as history. Projects with reusable current alignment can opt into a successor by refreshing captions. The production workflow applies its normal downstream freshness checks after a successor is published.
