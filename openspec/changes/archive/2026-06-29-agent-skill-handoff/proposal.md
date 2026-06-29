## Why

The app needs a stable contract for delegating work to Codex or Claude skills without coupling callers to arbitrary skill output directories. This change adds project-local request, status, and result artifacts so later research brief, script, storyboard, and source-claims-map workflows can create AI work requests, import structured outputs, and recover safely from bad or missing results.

## What Changes

- Add a project-local agent handoff contract for per-task request, status, result, structured JSON output, and Markdown companion artifacts.
- Allow callers to declare expected inputs, expected outputs, timestamps, project artifact references, task kind, and target skill in request files.
- Support independent reads of per-task status and imported result state.
- Validate missing outputs, invalid JSON, unsupported outputs, and schema issues into clear machine-readable validation states.
- Preserve the last valid imported artifact set when a later import attempt fails.
- Generate rerun instructions that identify the required skill, expected output files, and project context needed to retry.
- Represent recovery choices for reimport, retry/rerun, manual edit, and continue-with-warning flows.
- Keep the contract generic enough for research brief, script, storyboard, and source-claims-map tasks while leaving the actual skills and full artifact schemas for later slices.

## Capabilities

### New Capabilities
- `agent-skill-handoff`: Defines project-local AI task request, status, result import, validation, previous-valid preservation, rerun instructions, and recovery choice behavior.

### Modified Capabilities
- None.

## Impact

- Adds a new handoff domain module and public exports under `src/`.
- Adds project-local handoff persistence, likely under an `agent-handoff/` workspace path, with manifest registration for the handoff artifact set.
- Adds runtime validation and deterministic serialization for task request, status, and result files.
- Adds a minimal scriptable entrypoint for creating task requests, reading status/results, importing outputs, generating rerun instructions, and selecting recovery choices.
- Adds Vitest coverage for request creation, output declaration, status/result reads, import validation, previous-valid preservation, rerun instructions, and recovery states.
