## Why

Narration formatting permits 24 characters/second while publication permits 20, sending normal upstream output into a predictable failure. The quality runtime also offsets already-global cue timestamps again, creating impossible assessment intervals.

## What Changes

- Use an explicit shared publication-compatible readability contract in narration formatting and quality evaluation without changing the 20-character/second policy.
- Verify serialized millisecond cue timing after clipping, rounding, and safe gaps; report actionable unsatisfied timing rather than exporting apparently ready invalid captions.
- Preserve global rich-cue timestamps during quality adaptation and validate cue-to-scene linkage and canonical timeline bounds.
- Preserve application-level caption export history, truthful readiness and downstream input invalidation for future projects.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `narration-subtitle-pipeline`: strengthen deterministic readable formatting and global export-clock guarantees.
- `publish-candidate-quality`: make the exact quality-input contract explicit for globally timed caption cues.

## Impact

Issues 8 and 11 in `planning/issues/2026-10-13-quality-assessment-issues.md`. Affects narration formatter/service/export, production quality runtime, shared policy values, readiness/invalidation, and adapter integration tests. Caption layout stays owned by visual remediation. Uses existing narration and timeline operations, with no new provider or policy relaxation.


## Scope revision — 2026-10-16

The user cancelled recovery of the World of Warcraft test project. This change covers the application fixes and automated contract/integration evidence from Sections 1–2 only. Live project caption regeneration, timeline/package-request refresh, replacement package authoring and video quality remediation are out of scope. The completed Phase 1 verification remains evidence; cancellation is not evidence of successful live project recovery.
