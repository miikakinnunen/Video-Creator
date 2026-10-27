## Context

The current worker independently transcribes Kokoro narration using faster-whisper tiny.en. The version-2 reconciler can replace isolated individual words but cannot establish correspondence when token counts differ outside reviewed number/compound families. Its provisional one-to-one substitutions can drift after a deletion and report a later protected word as the conflict. `formatCaptionCues`, semantic scene mapping, acoustic edge contexts and `pacing-captions` all assume individually measured words. Merely overwriting the exported SRT would leave those consumers inconsistent.

The session reproduced the failure on a disposable copy of `/mnt/e/Video_Projects/story-of-jesus`: recognition completes for all six audio files, but reconciliation blocks `script-timeline` at “cannot”/“who” around 92.94 seconds. The earlier recognized passage at 77.24–79.74 seconds is “Two people pass him by to Samaritan stops.”; the script says “Two people pass him by, but a Samaritan stops.” These observations are diagnosis, not proof of the new behavior or of spoken-audio correctness. Temporary diagnostic files are not durable implementation evidence; apply must retain a portable regression fixture and reproducible acquisition instructions.

## Goals / Non-Goals

**Goals:** automatically use approved wording for bounded recognition conflicts; preserve measured span timing and raw recognition; support one-to-many/many-to-one and bounded adjacent substitutions; provide complete source/paced/export/package integration, reload compatibility and original-location diagnostics.

**Non-Goals:** a replacement speech engine, forced alignment, TTS changes, arbitrary transcript editing, correcting actual audio, unlimited passage replacement, invented measured word timestamps, weaker acoustic/PCM cut checks, or implementing the sibling acoustic-review UI.

## Decisions

### 1. Establish complete original correspondence before applying replacements

Keep the pure reconciliation boundary as the owner. Match approved and recognized lexical sequences monotonically within approved narration sections, preserving approved character offsets for punctuation/case. Retain reviewed numeric/compound equivalences. Establish exact original anchor runs before selecting bounded unmatched regions; never use provisional corrected words as anchors or allow a failed region to shift all subsequent comparisons. Sentence/scene boundaries constrain correspondence rather than trusting Whisper punctuation as sentence authority.

For an interior conflict, require original matching words on both sides and at least four exact contextual anchor words in total, found within eight neighboring lexical positions on each side. Context must uniquely locate the region in both complete section sequences. Repeated isolated “by”/“Samaritan” matches are insufficient without unique surrounding context. At an approved sentence edge, require four original anchors on the available side and a uniquely matched measured sentence envelope from original evidence; a section boundary alone does not prove an arbitrary sentence start/end. Corrected regions cannot corroborate neighboring corrections. Ambiguous or overlapping candidate mappings reject deterministically at the first original unresolved region. Bound sequence work and candidate enumeration; no combinatorial substitution search.

The initial version-3 policy allows at most four lexical tokens on each side of a mismatch and at most three seconds of measured conflict support. Protected numeric-value/negation differences retain existing rejection, except already reviewed equivalences. Token-count equality is not required. Pure recognition insertions can remove extra caption words while retaining their raw audio support; pure recognition omissions require positive bounded support between matched measured anchors, except the approved missing-article following-word policy below. An absent word with no positive support cannot be assigned invented time. Larger/unsupported conflicts return targeted recovery; no silent widening of these limits. Regression fixtures must verify these exact bounds, with any later policy change versioned explicitly.

Alternative: overwrite final subtitle strings. Rejected because raw word-based formatting/pacing would still disagree. Alternative: forced alignment. Not required for this bounded repair and would add a model/runtime dependency.

### 2. Represent replacements as first-class indivisible timed spans

Introduce correction algorithm version 3 and an explicit effective caption-unit representation: measured word units plus replacement-span units. A span records stable identity, approved token/character range and exact script surface text, original observed text/word IDs/phrase IDs, original anchor identities/ranges, measured support, basis/limits and binding hashes. Span boundaries come from the first/last conflicting measured units, or a positively bounded anchor gap for a missing recognized word; they never move matched anchors. Replacement text is not packed into a fake measured word. Raw measurements and their IDs, text, confidence and timing stay unchanged.

The effective stream represents every approved lexical token once and in order, with explicit provenance for removed recognized text. Script punctuation is selected by approved character ranges and deterministic ownership of boundary punctuation: the comma in “by, but a” appears once, without duplicating “by” or “Samaritan”. Keep existing presentation behavior for unaffected legacy/numeric units. Empty effective replacements are audit entries for omitted recognition text, not zero-duration visible caption units.

Validate finite positive support, source containment, original word order/identity uniqueness, nonoverlapping replacements, whole-section coverage and unique proof. Hash script text, raw alignment, audio, policy/version and unit decisions. Readers dispatch old algorithms 1/2 to frozen semantics; they do not reinterpret old envelopes using the more permissive policy. Explicit generate/refresh produces version 3. The exact wire layout is additive where possible, with explicit schema advancement if needed; unsupported readers must report regeneration/upgrade recovery, never misread a span as individual measurements.

### 3. Format effective units without inventing internal word measurements

Generalize caption allocation to a stream with unit text and measured outer support. It may group a replacement with neighboring units, counts its script words for layout/soft preferences and final reading speed, and treats the replacement as indivisible for timed splitting. Preserve existing global clock, line limits, 20 characters/second production ceiling, safe gaps and synchronization tolerance. If an indivisible span cannot fit any complete legal allocation, report its actual text, interval and constraint; do not stretch audio or silently relax limits.

Source SRT/VTT and rich JSON use identical approved wording and intervals; rich JSON retains spans and raw provenance. Preserve raw successful alignment as a source-bound reusable artifact even if reconciliation/formatting fails, separately from current caption readiness. Reuse-current must work for that valid raw cache without TTS/Whisper; invalid structural/media/hash/low-confidence output is not a reusable cache. Inspect the adapter's coarse lexical-similarity gate so eligible bounded differences reach reconciliation while actual runtime/model/confidence failures remain distinct.

### 4. Carry span authority through existing pacing and acoustic consumers

Semantic scene matching consumes the approved effective stream and maps ranges to original words or complete replacement spans. An interior replacement must not block a later unambiguous scene boundary merely because its token count changed. Source-to-production mapping moves whole spans and preserves their membership/proof. Paced captions use the same effective unit formatter and never bridge inserted scene pauses.

A replacement has no independently measured internal word boundary. Scene planning cannot cut/split a span or manufacture synthetic word IDs for the acoustic provider. Where a requested scene boundary lies inside a span, use another compatible approved completed-thought boundary only if existing editorial linkage permits it; otherwise return an exact scene/span issue. At span edges, existing independent acoustic/PCM evidence is still required; span text alone supplies no acoustic authority. Adapt acoustic context/reference validation and cache identities to consume explicit span-to-original support without inventing per-word measurements. Preserve all source samples once and current native/derived-clock protections.

This change owns compatibility with shipped acoustic behavior and tests its strict rejections. `improve-acoustic-boundary-recovery` retains calibration, reviewed cut decisions, preview operations and its new UI; it is not a formal prerequisite. Its PIL-49 must account for v3 spans when implementing new consumers, but this proposal does not close or claim those unimplemented paths.

Frozen package format need not change: prepare current canonical mapped captions/media/timeline, stale prior requests and keep approved bytes immutable. Prove a disposable package/render consumes corrected paced captions; do not invoke video authoring skills to implement this planning task.

### 5. Automatic success through existing operations; precise durable unresolved state

Default generate and explicit reuse-current run the same resolver. Accepted replacements require no extra operator approval and return ordinary success plus concise non-blocking correction details. Existing Narration UI exposes original/approved text and affected audio interval; preserve listening-review warning because intended caption text does not establish spoken correctness. The typed stage, route, client, command and restart reads retain the same decisions. Deduplicate summaries and reject obsolete asynchronous responses.

Unresolved conflicts report the first original region, neighboring original anchors, approved/observed passages, measured interval/IDs, failure category and recovery. Persist that state against source bindings so reload retains it. Offer existing relevant actions (retry timing for bad recognition; regenerate only affected narration section if actual speech is wrong). Do not recommend changing correct approved script text to match recognition. Alignment setup, unresolved correspondence, formatting and acoustic-cut failure remain distinct. Preserve prior successful history without presenting it as current recovery success.

## Risks / Trade-offs

- [Approved captions hide a real narration error] → preserve raw evidence and show inspectable non-blocking correction/listening details; protected meaning differences and broad omissions remain blocked.
- [Nearby repeated words select the wrong passage] → require unique original context in both full section sequences and complete monotonic coverage before replacements.
- [Word-based consumers silently treat spans as words] → explicit discriminated unit types, consumer inventory and source → paced → package/render tests, including forbidden internal cuts.
- [An indivisible replacement exceeds layout limits] → keep the accepted family bounded and report a distinct formatting blocker using real available support.
- [New policy changes old meaning or races source edits] → frozen legacy resolvers, current binding rechecks, atomic successor publication and unchanged approved history.

## Migration Plan

Phase 1 establishes v3 correspondence, effective units, frozen legacy readers and source formatting/cache behavior with portable real-case regression plus adversarial tests. Capture the public unit contract and unfinished downstream obligations in the apply handoff; phase 1 is not end-to-end completion. Phase 2 wires all pacing/acoustic/operator/package consumers and verifies restart, invalidation and render acceptance. No read-time migration or user-project writes: explicit timing generation/refresh creates successors. Rollback preserves new raw/history artifacts and asks for supported regeneration instead of claiming unsupported v3 captions current.

## Open Questions

No user decision blocks proposing this scope. Implementation must select the smallest explicit wire-schema change that preserves v1/v2 reads and fixes every inventoried consumer; this is an implementation task, not permission to defer pacing integration. The proposed four-token/three-second bounds are a conservative initial versioned policy, not evidence of spoken accuracy. Acceptance must inventory every blocker found in the six-file real project rather than assume repairing the first mismatch proves the whole workflow.

## Approved article-support extension (task 4.3)

The user explicitly accepts caption “a”/“an” even when that article is absent
from spoken audio, and authorized implementation plus continuation of apply.
When a single missing article has no usable anchor gap, absorb the following
exact, individually measured nonprotected word in the same approved sentence
into one replacement span. Use only that original word's finite positive outer
support (at most three seconds), preserve its raw identity/text/confidence, and
never create internal timestamps or permit internal scene/acoustic cuts. Retain
unique original context and existing four-token/three-second bounds; the absorbed
word cannot also serve as an outside anchor. For an article bundle only, original multi-token measured words
may be traversed inside the eight-lexical-position context window but their
lexical pieces do not count as independent anchors. Other unsupported omissions
still block. A positive gap continues using the existing gap policy.

Wire policy: schema 2 / algorithm 3 adds optional literal
`missingArticleSupport: "following-measured-word-v1"`. Explicit generation emits
the marker; absent-marker historical v3 proofs recompute with the original strict
policy, never implicitly upgrading. Unknown marker/tampered decisions reject.
Existing span consumers need no new unit kind or synthetic measured word.
Task 4.3 temporarily includes this behavior repair with public RED before real
acceptance rerun; tasks 4.4–4.5 retain deterministic/full-gate ownership.
