## Context

The reported double-slit project has 200 exported cues, 73 below one second and 13 containing a single whitespace-delimited word. At 19.840–23.433 seconds it displays `can tell`, `us about`, `their route.`, `Keep three`, `parts of`, `the apparatus`, `in view,` in 0.4–0.65 second bursts. These intervals already exist in rich JSON and SRT and are copied into the composition; rendering is not inventing the fragmentation.

`formatCaptionCues` keeps one earliest-completing allocation per word boundary. Punctuation and cue count only break exact completion ties. Earlier completion proves suffix feasibility but is not a viewing-comfort objective. A later post-pass adjusts display edges without reconsidering grouping. Production accepts 0.4–7 second cues, 42 characters per line, two lines, 20 characters/second and 40 ms gaps.

The completed, unarchived `fix-caption-display-allocation` change established global integer-millisecond allocation with default 300 ms synchronization windows, actual-silence borrowing, positive intersection with a cue's speech, constructive continuation, export consistency and durable failure recovery. Preserve that behavior and its tests. No formal `blocked-by` dependency is introduced; existing runtime code and capability contracts are the integration baseline. Do not modify or archive the earlier change as part of this proposal.

## Goals / Non-Goals

**Goals:** Stable phrase-sized captions during continuous speech; soft targets around five words and one second; deterministic quality selection among complete feasible schedules; preserved source evidence, timing feasibility and downstream lifecycle; independently testable grouping improvements.

**Non-Goals:** A five-word minimum, a new hard one-second limit, semantic rewriting, LLM/NLP grouping, TTS/speed changes, crossing narration segment/audio boundaries, new UI controls, policy overrides, new quality-report checks, automatic live-project mutation, package authoring or rendering.

## Decisions

### 1. Separate hard validity from soft viewing preferences

Keep all current hard limits, synchronization windows, silence borrowing, text conservation, global rounding, segment containment and constructive feasibility. Add optional source-compatible formatter preferences with production defaults of five preferred minimum words and one second preferred minimum display duration. These preferences never make a hard-feasible input fail. Retain the 0.4-second hard floor and existing maximum rather than treating every short cue as invalid. Define word count deterministically as nonempty whitespace-delimited tokens in emitted text; it is a viewing heuristic, not a linguistic model.

Validate injected preferences as finite positive values (word target an integer); omitted preferences receive defaults. Handle a preferred dwell target above a custom hard maximum as an unattainable soft preference, not an incompatible hard constraint. Document validation and retain compatibility with injected tiny-clock oracle options.

Alternatives: a hard five-word minimum rejects short sentences; raising only the duration floor can reject otherwise feasible narration; render-only merging diverges from registered subtitles and timing evidence.

### 2. Prefer natural boundaries, then reduce fragmentation

For complete hard-feasible schedules, compare a documented deterministic lexicographic quality score:

1. Minimize crossing a sentence-ending token (`.`, `?`, `!`, allowing closing quotation/bracket characters) or a genuine aligned silence of at least 500 ms. These are strong preferences, not new feasibility blockers; punctuation detection is a documented heuristic.
2. Minimize total short-group word deficit, `sum(max(0, preferredWords - wordCount))`.
3. Minimize total display-time deficit below the preferred dwell time, measured on final integer-millisecond display intervals.
4. Minimize total cue count, then prefer breaks at available clause punctuation, then minimize display-edge displacement from speech; use stable word/endpoint ordering for exact ties.

This favors a coherent eight-word phrase over four two-word fragments, while a naturally isolated `Yes.` remains valid. Line capacity and the seven-second maximum keep fewer-cue preference from producing unlimited text blocks. Approximately five words is a lower comfort target, not a fixed group size. Long readable phrases remain welcome. Exceptions at boundaries do not authorize unrelated short groups in continuous speech.

Preserve contiguous word order. Artificial transcriber phrase boundaries alone do not prevent grouping: enumerate candidates across adjacent phrases within the same narration segment when hard constraints permit. Respect natural pauses and sentence endings via the score above, retaining all contributing phrase IDs in order without duplication. Single-phrase cues retain their current shape. Do not fabricate phrase IDs, alter timestamps or merge audio segments. Add natural-boundary fixtures so naive merges solely to meet five words cannot pass.

### 3. Retain feasibility and quality states together

An earlier ending with worse grouping cannot dominate a later ending with better grouping. Replace the single earliest-end state with constructive nondominated states keyed by consumed-word boundary, carrying completion time, accumulated quality cost and predecessor allocations. Prune only when another state is no later and no worse in all future-relevant quality dimensions; justify any additional dominance assumptions. Candidate timing must account for dwell preference as well as earliest feasible completion, so it can select a longer comfortable interval when slack exists.

Retain the existing feasibility solver as a reference or equivalent lossless feasibility component, not a silent fallback that skips quality selection on difficult input. A greedy merge of its chosen path is insufficient: a better grouping may require a different earlier allocation. Do not simply reverse the current end/count comparison, limit retained states to a fixed beam, cap word groups arbitrarily, or report a search budget exhaustion as infeasible speech.

The implementation must document its interval/state representation and complexity. Use line capacity, finite integer timing windows and proven dominance to control work. If critical-endpoint enumeration replaces all millisecond alternatives, prove its coverage against an independent exhaustive tiny-input oracle. Score the final emitted intervals; a post-retiming pass must not invalidate the chosen ranking or suffix feasibility. Independent tests must compare both existence and preferred grouping on small examples, not reuse the production scorer/allocator to manufacture expected answers.

### 4. Ship through existing production operations

Keep `formatCaptionCues` as the deep formatting boundary. The narration service supplies production preferences and persists the chosen cues through normal timing generation. Exports, canonical timeline and structured quality analysis continue consuming one common global cue list. Audit every `phraseIds` consumer, including validation and serialization, for multiple contributing phrases. Require each cue's IDs to resolve to exactly the aligned words it contains; timeline scene association remains by canonical cue IDs.

Do not add a short-cue publication failure or silently rewrite saved artifacts on read/startup. Existing ready projects stay readable until the operator explicitly regenerates subtitle timing, exports and timeline. Changed cue/export identities then stale dependent packages through the existing lifecycle; author/import/approve a successor package before rendering. Preserve original WAVs, alignment evidence and previous artifact history. Reuse only alignment that existing freshness checks consider current; do not bypass normal alignment regeneration or claim a no-model path if the service requires the existing local alignment runtime.

No new frontend action or route is required. Update narration documentation with the regeneration sequence and explain that unchanged audio does not need TTS regeneration just to improve caption grouping. Keep current actionable diagnostics for genuinely impossible inputs.

## Risks / Trade-offs

- State growth from quality-aware scheduling → independent oracle, documented pruning proof and a dense long-input performance regression using production limits; retain all feasible continuations.
- Numeric score looks better but captions remain unpleasant → synthetic exact grouping assertions and read-only/disposable real-passage before/after tables; inspect continuity, natural breaks and actual dwell times rather than only totals.
- Whisper phrase boundaries create artificial short cues → continuous cross-phrase fixture and exact multiple-phrase provenance tests.
- Short legitimate speech is merged awkwardly → isolated short sentence, pause, segment-tail, line-capacity and forced-short fixtures.
- Quality can improve at the expense of sync → unchanged 300 ms/silence/audio constraints and final serialized-clock analyzer checks.
- Live project changed accidentally during acceptance → use saved derived synthetic fixtures and an explicit opt-in disposable copy, hashing original documents/audio before and after.
- Earlier allocation proposal is complete but unarchived → leave its artifacts untouched, preserve deployed constraints, and review delta compatibility with both its spec and tests during apply/archive.

## Migration Plan

No persistence migration, dependency installation or automatic project repair. Deploy the formatter change, explicitly regenerate timing → subtitle exports → production timeline, then rebuild/import/approve the render package and render/reassess when desired. Historical outputs stay available. Reverting code affects future generation only; it must not mutate already registered successor artifacts.

## Open Questions

No product questions block this proposal. Five words, one-second dwell and 500 ms pause detection are proposed soft defaults. Implementation must demonstrate the stated grouping choices and feasibility preservation before tuning them; any material preference-order change must update this design and its observable scenarios.
