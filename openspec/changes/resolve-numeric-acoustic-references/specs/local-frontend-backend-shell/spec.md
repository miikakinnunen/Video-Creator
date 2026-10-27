## MODIFIED Requirements

### Requirement: Acoustic refinement uses the existing production recovery workflow
The system SHALL lazily resolve the independent speech-edge provider through
normal backend startup and existing timeline operations when strict aligned-gap
verification requires refinement. Missing or invalid local model/runtime assets,
unsafe evidence and storage failures SHALL have actionable existing-stage recovery
and SHALL NOT silently fall back to unverified cuts or source regeneration. Numeric pronunciation preparation SHALL use the shared speech service and return typed actual-expression/segment recovery distinct from runtime setup, semantic mismatch and evaluated unsafe cuts. The existing Narration workflow SHALL expose pronunciation review without requiring script rewrites for supported digit-only numbers. Typed recovery and choice freshness SHALL survive normal startup, command/HTTP/client, persistence, stage/next-action, package/render readiness and reload.

#### Scenario: Refinement needs an unavailable local model
- **WHEN** current inputs require acoustic refinement but the pinned model/runtime is unavailable or fails identity validation
- **THEN** Generate timeline returns tool-specific setup and regeneration guidance, preserves prior successful state and exposes the same blocker after reload without a runtime download

#### Scenario: Cached edge evidence survives backend restart
- **WHEN** backend restart retains verified source-bound acoustic evidence and only the configured pause changes
- **THEN** existing route and command reuse that evidence, stale the old policy-bound successor and produce a new successor without invoking TTS or alignment

## ADDED Requirements

### Requirement: Numeric speech operations are reachable through the normal application
The system SHALL construct/inject the shared speech service at default startup and expose read/set/revoke pronunciation operations plus bounded existing-audio preview through public commands and typed HTTP/client contracts. Mutations SHALL require expected revision, exact expression/source binding and validated new-synthesis or existing-audio mode. Missing dependencies and stale requests SHALL return actionable typed results without pretending to save. Preview SHALL accept server-owned expression identity/binding rather than arbitrary paths/times.

#### Scenario: End-to-end pronunciation operation
- **WHEN** an operator reads, saves or revokes a reading through the Narration UI or a scriptable caller
- **THEN** the real service validates/persists it, refreshed stage/workflow state reflects actual prerequisites and restart returns consistent decision history/readiness

#### Scenario: Preview rejects source escape or stale audio
- **WHEN** preview input targets unknown expression ownership, stale binding, changed audio or out-of-bounds support
- **THEN** normal HTTP returns bounded typed recovery without exposing arbitrary project files or allowing blind confirmation

### Requirement: Narration provides numeric spoken previews and pronunciation recovery
The system SHALL display numeric source text alongside selected spoken wording and selection reason, allow supported alternatives/validated custom text, distinguish draft/saved/stale/revoked decisions and provide save/revoke actions with correct next-step guidance. New-synthesis unresolved semantics SHALL be reachable before audio generation. Existing-audio choices SHALL require contained preview/listening confirmation. Supported numeric recovery SHALL preserve script/caption display and existing recordings; semantic errors/unsupported content SHALL retain ordinary edit/regenerate recovery. Keyboard, narrow layout and stale project/action guards SHALL cover these controls.

#### Scenario: New narration previews a year and percentage
- **WHEN** the operator prepares `in 1989` and `12.5%` for synthesis
- **THEN** Narration shows nineteen eighty nine and twelve point five percent with editable eligible readings and synthesis records the chosen plan

#### Scenario: Resolve a digit-only historical year
- **WHEN** `1989` appears in both script and recognition and automatic reading selection is unresolved
- **THEN** Narration offers a bounded audio preview and year/cardinal/digit reading choices plus validated entry, saves explicit listening confirmation and guides cached refresh/timeline regeneration without requiring script edits or TTS

#### Scenario: Save wording does not claim a safe cut
- **WHEN** a pronunciation is saved but independent cut evidence fails
- **THEN** UI retains the acoustic blocker and does not show timeline/package success from the saved wording or earlier exports

#### Scenario: Project navigation and concurrent save
- **WHEN** a preview/save/revoke response belongs to an earlier project or obsolete revision
- **THEN** current draft/playback/readiness remains protected and the operator receives current-state recovery

#### Scenario: Source speech has a different numeric value
- **WHEN** the operator attempts to enter a different number or unit to match erroneous speech
- **THEN** the server and UI reject the override and direct ordinary script/alignment/audio correction rather than labeling it pronunciation recovery
