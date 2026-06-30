## Context

The local-first video creator already has workspace manifests, source capture/readiness, asset rights, and agent handoff contracts. Agent handoff can import the task-family outputs for research brief, script, storyboard, and source-claims-map, but downstream stages still need a domain artifact model that validates those outputs as one coherent set, tracks versions and hashes, accepts safe human edits, preserves prior valid versions, and exposes readiness for later approval and rendering.

This slice should follow the existing module shape:

- Domain types and runtime validation in a focused module.
- Deterministic serialization and hashing for inspectable JSON artifacts.
- A service factory that owns project-local load/save/edit/readiness behavior through injected workspace, source, and handoff boundaries.
- A minimal scriptable entrypoint for tests and future UI/backend callers.

## Goals / Non-Goals

**Goals:**

- Define the supported artifact schema for `research_brief`, `script`, `storyboard`, and `source_claims_map`.
- Validate the required artifact set before it can become active.
- Persist active and previous-valid artifact versions with stable version and hash metadata.
- Allow inline edits to explicitly editable fields while rejecting structural corruption.
- Resolve important script claims to captured source records and report missing or invalid mappings.
- Flag unsupported claims, hype, sensational phrasing, political dunking, fake certainty, and similar factual-quality concerns for review.
- Report artifact readiness for approval/rendering and mark downstream stages stale after meaningful artifact changes.

**Non-Goals:**

- Do not generate AI prompts or invoke AI providers.
- Do not build the full frontend editing surface.
- Do not implement approval UI, narration, subtitle, storyboard rendering, or final video output.
- Do not change the source, handoff, asset, or workspace spec contracts unless implementation discovers an unavoidable gap.

## Decisions

### Store the artifact set as a project-local JSON bundle

The active artifact set should be persisted as one versioned JSON bundle, with optional Markdown companions remaining handoff-owned. This keeps cross-artifact validation atomic: the script can be checked against the claim map and storyboard in a single load/save path.

Alternative considered: storing each artifact as an independent file. That would make individual edits simpler, but it would scatter validation state and make previous-valid preservation harder when one artifact becomes malformed.

### Keep artifact validation domain-specific but dependency-light

Validation should be implemented with local TypeScript runtime checks, matching the existing source and handoff modules. The validators should reject unsupported schema versions, missing required fields, unknown artifact kinds, broken claim mappings, invalid editable paths, and malformed review flags.

Alternative considered: adding a schema library. The project currently has no schema dependency, and the current hand-written validators are adequate for this bounded shape.

### Treat edits as patch operations over named editable fields

The service should expose operations for supported editable targets rather than accepting arbitrary JSON replacement. Editable targets include summary text, script section text, storyboard scene fields, claim text/review notes, and review flag resolution notes. Each accepted edit produces a newly hashed artifact set and registers the updated artifact with the workspace manifest.

Alternative considered: accepting raw full-document replacement. That is useful for imports, but unsafe for inline review because it can silently delete structure that later stages require.

### Preserve previous valid versions on failed import or edit

Imports from handoff and manual edits should validate before replacing the active artifact set. If validation fails, the service should return structured issues and keep the latest valid set readable. This mirrors the handoff preservation behavior and prevents later approval/render stages from consuming broken output.

Alternative considered: writing invalid output with an error marker. That improves inspectability but weakens the active artifact contract; failed attempts can instead be stored as non-active attempts if implementation needs diagnostics.

### Readiness is computed from source grounding, artifact validity, and review state

Readiness should report whether the required artifact set is present, valid, source-grounded, current against source readiness, and free of unresolved blocking review flags. It should include issue lists so callers can drive recovery without knowing the internal file layout.

Alternative considered: using only manifest stage state. Manifest state is necessary for workflow visibility, but not detailed enough to explain which claim, source, or artifact blocks readiness.

## Risks / Trade-offs

- [Risk] The initial schema may be too narrow for later AI outputs. → Mitigation: version the artifact schema and keep fields extensible with explicit optional metadata arrays.
- [Risk] Claim grounding can be falsely reassuring if the map only links source IDs without evidence detail. → Mitigation: require each important claim mapping to include source IDs and at least one evidence reference or quoted/excerpted support field.
- [Risk] Hashes may change for harmless metadata churn. → Mitigation: define meaningful content hashing over normalized artifact content plus editable review state, excluding transient timestamps where possible.
- [Risk] Downstream stale-stage behavior may be over-eager. → Mitigation: route invalidation through the workspace service's configured dependency map and only trigger it after accepted active-version changes.
- [Risk] Inline edit support can grow large quickly. → Mitigation: start with the editable fields required by this slice and reject unsupported edit paths with structured validation issues.

## Migration Plan

No migration is needed for existing projects because this introduces a new artifact family. New projects can create the artifact bundle after handoff import; existing test fixtures can opt in by adding the artifact file and manifest registration.

Rollback is to remove the new module, entrypoint, tests, and unarchived OpenSpec change before any downstream slices depend on it.

## Open Questions

- Which exact downstream stage IDs should be configured as stale after artifact edits during implementation: approval only, or approval plus narration/subtitles/render when those stages exist?
- Should the active artifact bundle keep previous valid versions inline as metadata, or store versioned files under a project-local artifact history directory?
