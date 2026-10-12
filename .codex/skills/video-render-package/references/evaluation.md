# Evaluation Guide

Use `eval-cases.json` to forward-test the skill against four topic-neutral visual branches. Each case supplies a minimal scene/materialization prompt and assertions rather than a preferred aesthetic answer.

For each case:

1. Provide a fresh agent only the skill path, a canonical synthetic `request.json`, and the case inputs.
2. Keep fixture projects isolated so one case cannot discover another's output.
3. Require a request-declared package/report. For scoped unresolved graphics, use the actual production command to record declarations, inspect refreshed identities and only then finalize. Reuse fulfilled local media; missing media is a blocked control case.
4. Score the output against the common assertions and the case assertions.
5. Preserve failing logs/diffs outside the next agent's context; revise the skill, not the expected creative answer.

Common assertions:

- All declared inputs are consumed by capability rather than a topic-specific path.
- Timeline duration is the sole clock and matches render settings.
- Every visual requirement maps to a frozen asset or reviewed composition declaration.
- Every render reference is local and declared exactly once.
- Narration and captions are copied without semantic replacement.
- HyperFrames lint/validate/inspect and representative snapshots pass.
- Manifest structural validation and semantic hash pass.
- The manifest contains deterministic `qualityReview` caption regions, scene/visual roles, timeline-contained review points, member-owned expected evidence, and resolved attribution identities.
- The report exposes assumptions, warnings, previews, and recovery evidence.
- No handoff request/status/result, approval, final render or upstream editorial/audio/timing artifact is mutated. Authorized graphic recording alone may update the ledger through the documented production boundary; refreshed identities must appear in the sealed snapshot.
- No preparation file is fabricated for a legacy task. Missing bounded authorization, command/runtime setup or missing media reports exact recovery and preserves prior candidates.
- An unchanged rerun is idempotent; a meaningful change is a clear successor.
- Changing only structured quality-review evidence changes the semantic package identity, while an invalid successor preserves the previous valid manifest.

The Path of Exile project may be used as an additional bounded integration fixture. Its subject matter and style must never become an assertion or reusable default.
