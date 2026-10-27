## Why

Subtitle generation currently blocks when recognition merges or splits words even though the approved script provides the intended wording. In the Story of Jesus project, recognized “pass him by to Samaritan stops” versus approved “pass him by, but a Samaritan stops” also shifts later comparisons and produces a misleading “cannot” versus “who” error.

## What Changes

- Automatically replace bounded recognition conflicts with the approved script passage between uniquely established original anchors, including one-to-many, many-to-one and short adjacent substitutions.
- Preserve measured outer timing as an indivisible replacement span; retain raw recognition and distinguish span timing from unavailable internal word measurements.
- Carry the same effective wording, punctuation and span provenance through source captions, SRT/VTT/JSON, paced captions, timeline inputs and frozen render-package preparation.
- Keep accepted corrections non-blocking in the existing Narration workflow. Report unresolved conflicts at their original location with specific recovery, without requiring script edits for recognition mistakes.
- Version the policy and representation, retain legacy correction semantics and explicit cached refresh, and preserve history, approval freshness and downstream invalidation.
- Retain timing, readability and acoustic cut safeguards; matched replacement text alone cannot authorize a cut inside a replacement span.

## Capabilities

### New Capabilities

None. This extends the current narration, timeline and shell contracts.

### Modified Capabilities

- `narration-subtitle-pipeline`: bounded anchor-based span reconciliation, script-authoritative replacement wording, formatting/provenance, versioned refresh and precise rejection.
- `production-timeline`: consume replacement spans without word-count failures, map them through pacing, and prevent inferred internal boundaries from becoming cut evidence.
- `local-frontend-backend-shell`: automatic correction through existing actions, inspectable non-blocking replacement details and original-conflict recovery.

## Impact

Changes affect narration timing/correction types and validators, script correspondence, provider/service eligibility, caption formatting/exports, default startup, timeline semantic/acoustic consumers and paced captions, typed stage/command/route/client/UI contracts, documentation and regression fixtures. No new alignment engine, model, credential, environment variable or manual caption editor is planned. Persisted correction semantics advance with compatible readers; existing approved packages remain immutable.

No formal blocked-by change. The archived `improve-caption-boundary-reconciliation` supplies the shipped isolated-correction and refresh baseline. The open `improve-acoustic-boundary-recovery` is related work, not a prerequisite: this change owns compatibility with existing acoustic consumers and replacement-span safety; the sibling retains contextual acoustic calibration and new boundary-review operations. This proposal explicitly revises the canonical blanket rejection of missing/extra words and adjacent substitutions for the bounded accepted family.

## Approved apply extension

The user authorized a narrow missing-article policy: where an omitted approved
`a`/`an` has no usable gap, use the following exact measured word's whole support
as one indivisible replacement span, with existing original-context and safety
constraints. Caption/article agreement with actual speech is not a blocking
condition for this exception. Preserve script/audio/raw evidence and frozen
historical policy reads. See the explicit design/spec decision and task 4.3 proof.
