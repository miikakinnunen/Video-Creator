## Context

`reconcileScriptSpeechTiming` already resolves effective caption words against immutable Whisper measurements. Its isolated substitution branch requires two matching tokens on each side and refuses sentence-edge context. `matchPacingLexicalUnits` separately recognizes numbers, compounds and recently added proper-name exceptions. Acceptance as an equivalent previously short-circuited caption replacement. Session changes now record approved spellings for those exceptions, but do not generalize the context rule.

The synced and archived `add-natural-scene-pauses` established the current correction envelope, cached source refresh and downstream effective-word consumption. The canonical `Bounded script-word reconciliation preserves recognition` requirement in `openspec/specs/narration-subtitle-pipeline/spec.md` is the baseline; historical artifacts are preserved at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`. This proposal extends that contract; it does not rewrite that change's tasks, ledgers or closure evidence. See [planning audits](planning-audit.md).

Implemented patch details, reasons and exact verification limits: [2026-10-25 session supplement](../archive/2026-10-25-add-natural-scene-pauses/evidence/session-fixes-2026-10-25.md). This is baseline evidence, not acceptance of this proposal.

## Goals / Non-Goals

**Goals:** reliable isolated correction at sentence/section edges, script spelling in effective captions, deterministic source-bound provenance, precise rejection of unsafe correspondence and unchanged measured timing.

**Non-Goals:** replacing Whisper with forced alignment, claiming a caption correction proves spoken accuracy, changing TTS or automatically editing approved script/storyboard, fixing acoustic cut confidence, adding a manual caption editor, or supporting insertions/deletions through fabricated timestamps.

## Decisions

### 1. Separate correspondence from effective caption wording

Keep the pure reconciliation module as owner of decisions. Build an ordered complete script-to-measured-unit correspondence before selecting approved wording. An accepted one-to-one spelling/substitution must produce a correction entry even when the matcher already calls it equivalent. Preserve approved token spelling/case and measured punctuation under the current presentation convention. Preserve supported numeric/compound groups and their measured identities when token counts differ; do not split them or force all punctuation/casing to match the script.

Alternative: a growing name dictionary. Keep existing reviewed equivalences as compatibility input, but acceptance tests must cover previously unlisted names. The generic correction path must not depend on adding a name to that dictionary. Do not introduce global accent-insensitive semantic equality in the shared matcher.

### 2. Bounded available context, with explicit ambiguity rules

For a single nonnumeric, non-negation one-to-one mismatch, inspect contiguous exact anchors within the approved sentence and its unique monotonic measured correspondence. Require at least four exact lexical anchor words in total, within at most eight neighboring positions on either side, with at least two consecutive anchors on one side. At sentence starts all four may follow; at sentence ends all four may precede. Interior two-before/two-after corrections remain supported. Do not cross a sentence or narration-section edge to manufacture missing context. A short sentence with insufficient anchors remains reviewable rather than automatically corrected.

Require a unique placement in both complete segment sequences; repeated qualifying anchor contexts, multiple possible correspondences, adjacent unresolved substitutions, insertions/deletions, protected numeric/negation changes and unsafe/bundled word timing remain blocked. Corrections are isolated by original anchors: an earlier corrected token cannot become new independent evidence for a neighboring correction. No whole-section similarity threshold can override these checks. Bound work by token count and context window; no unbounded edit-distance search.

These are correspondence safeguards, not proof that the TTS utterance is correct. Preserve the current listening-review warning for every material lexical correction. The specification requires these deterministic bounds; changing them later is a policy/version change with regression evidence.

### 3. Persist decisions and version their meaning

Introduce reconciliation algorithm version 2 with provenance sufficient to distinguish exact/reviewed spelling and contextual sentence-start/interior/sentence-end substitutions. Keep raw timing/audio hashes, approved-text hash, measured word/phrase IDs, original and effective text/ranges, anchor IDs and algorithm identity. Validate duplicate identities, ordering, overlap and media bounds for every corrected segment.

Readers retain the version-1 validation semantics for existing envelopes; do not reinterpret old proof using the new algorithm or rewrite on read. Explicit source-caption refresh from unchanged raw alignment creates a version-2 successor and stales affected exports/timeline/package inputs normally. Unsupported/tampered versions block with refresh guidance. Keep wire fields additive where possible and test legacy JSON round trips.

### 4. One effective-word result across consumers

Normal timing generation, explicit reuse-current, readiness/reload, source JSON/SRT/VTT, timeline input readers and paced captions must resolve the same correction envelope. Reuse-current remains available through the typed command and becomes an explicit optional mode on the existing timing route/client with a secondary “Refresh captions from existing alignment” Narration control. Preserve the default generate behavior; do not implicitly resynthesize audio or rerun Whisper when a user requests cached refresh.

Alternative: fixing only export strings. Rejected because it would leave captions and pacing with different words and hashes. Shared lexical correspondence changes must preserve number/compound behavior for downstream acoustic consumers; acoustic acceptance belongs to the sibling proposal.

## Risks / Trade-offs

- [A script word can hide a real narration mistake] → Limit automatic correction to bounded isolated correspondence, retain original recognition, expose listening warnings and block protected differences.
- [Repeated sentences look uniquely correct locally] → Validate both whole-segment placement and original anchor uniqueness, including repeated-context adversarial tests.
- [Changed semantics make old envelopes appear corrupt] → Version-specific validation and explicit cached refresh, preserving history and frozen approvals.
- [Corrected text breaks downstream consumers] → Route/command/restart tests cover source and paced exports; the sibling acoustic proposal owns its model-encoding and cut-policy fixes.

## Migration Plan

Inventory session changes before implementation; retain regression coverage for accepted equivalents selecting approved spelling. Add general sentence-edge tests before replacing the rigid offsets. Deploy version-aware readers before producing version-2 envelopes. Refresh only on explicit action; failed refresh preserves historical valid artifacts and presents current stale/blocked readiness. Rollback retains raw audio/timing and history; readers unable to consume version 2 must report regeneration guidance, not claim an older successor current.

## Open Questions

No product decision blocks implementation. Apply must compare the new delta against the synced canonical reconciliation/export requirements and retain unaffected scenarios when preparing the final spec merge. The pacing baseline is already archived; no further baseline sync/archive is required. The four-anchor/eight-position bound is the initial specified policy, not an assertion of measured speech accuracy.
