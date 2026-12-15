## Why

The numeric parser can group valid English into an unsupported expression, leaving the operator unable to resolve it in Narration. Operators have also reported an approval cycle between individual fixes and previously saved decisions, such as “point,” returning after reapproval.

## What Changes

- Add **Review phrase** for rejected groupings in Narration. Show surrounding text and suggest a grouping when the app can validate one. Let the operator adjust the range and grouping, preview the unchanged spoken wording, and confirm it for new synthesis.
- Let operators review and save multiple blockers in the same visit, with a single save for the reviewed set. Pronunciation-only saves preserve editorial approvals. Where actual editorial changes require approval, collect work before one normal approval pass and resume with valid decisions carried forward.
- Keep previously confirmed new-synthesis choices, including legacy “point” reviews, when the same occurrence and meaning can be revalidated against the next source version. Show targeted review for changed or ambiguous occurrences.
- Use the confirmed grouping through narration, captions and timeline verification. Provide a direct link to the existing editorial workflow for wording that still requires editing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `numeric-speech-normalization` adds validated phrase grouping, batch preparation and occurrence-safe decision continuity.
- `local-frontend-backend-shell` exposes the review pass, saves and current approval guidance in the normal Narration workflow.
- `narration-subtitle-pipeline` applies reviewed grouping to current approved synthesis and measured caption correspondence.
- `production-timeline` uses the approved, audio-bound grouping in acoustic references and downstream freshness.

## Impact

Affected surfaces include the shared numeric validator, revisioned pronunciation persistence, approved-script readers, workflow projection, default startup, commands, typed HTTP/client contracts, Narration controls and linked editorial recovery. The change uses the existing runtime, storage and approval mechanisms. Existing-audio confirmation retains its evidence requirements. Implementation acceptance covers both the no-editorial-edit workflow and one approval pass after actual editorial edits.
