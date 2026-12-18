## Why

Book of Enoch's Timeline section has an extra independently timed “As” before the approved sentence beginning “Azazel reveals…”. The sentence-envelope check blocks caption publication even though the saved alignment may support omitting the extra word and starting the caption at “Azazel”. See the [issue and matcher experiment](../../../planning/issues/2026-12-16-extra-recognized-word-at-caption-sentence-boundary.md).

## What Changes

- Assign a zero-width approved span at an internal sentence boundary to the following sentence. Define ownership at both ends of a narration section and use the same rule for matching and persisted proof.
- Omit one independently measured extra word when the original sentence envelope, timing, protected-wording checks and four unique exact anchors support the decision. Let the search pass a fully matched shared measurement within the existing context limit. It contributes zero independent anchors.
- Preserve the removed word's original text, IDs and interval in the removal proof. Publish approved wording using the retained words' measured timing and replay earlier proofs with their recorded rules.
- Verify fresh timing, cached refresh, restart, subtitle exports and production consumption on a deterministic fixture. Refresh an isolated Book of Enoch copy and record the next actual blocker if present.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `narration-subtitle-pipeline` extends the existing anchored caption span requirement to verified single-word removals at sentence edges.

## Impact

The existing timing route and cached refresh action use the updated reconciliation policy. The affected code includes anchored matching, removal proof construction and persisted replay. Subtitle exports and timeline generation consume the resulting source captions through their existing validation and freshness paths.

## Non-goals

- Listening-confirmed removal for conflicts that fail automatic verification.
- Resolving independent Book of Enoch blockers surfaced by the new refresh.
