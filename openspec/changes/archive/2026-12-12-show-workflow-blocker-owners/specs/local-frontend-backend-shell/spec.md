## MODIFIED Requirements

### Requirement: Dashboard exposes workflow stage tabs

The system SHALL provide an accessible ordered workflow navigator for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs; it SHALL present these stages as numbered production steps, SHALL keep every stage inspectable, and SHALL present Outputs to operators as the Review & Publish deliverable-consumption step while preserving the existing `outputs` stage identifier. Render SHALL guide package handoff through publish review, while Outputs SHALL remain a distinct deliverable-consumption surface for technical, review, and publish candidates.

The navigator SHALL distinguish tabs that own supported recovery work from tabs waiting on recovery elsewhere. It SHALL make that distinction available in visible text and to assistive technology. The collapsed selector SHALL show a workflow attention cue alongside the selected stage whenever supported recovery work exists.

#### Scenario: Stage navigation uses backend state

- **WHEN** an operator changes workflow steps
- **THEN** the app displays state and available actions for the selected stage using backend responses

#### Scenario: Navigator communicates stage state

- **WHEN** project stage badges and readiness summaries identify completed, current, blocked, failed, stale, or not-yet-started work
- **THEN** the navigator presents a corresponding operator-facing complete, current, needs-attention, blocked, stale, or upcoming state using text or accessible labeling in addition to color

#### Scenario: Blocked and future stages remain inspectable

- **WHEN** an operator selects a stage whose mutation prerequisites are not satisfied
- **THEN** the app opens that stage, explains its purpose and unmet prerequisites, and leaves invalid mutations unavailable without preventing inspection

#### Scenario: Narration and subtitles use route-backed controls

- **WHEN** the operator opens the Narration/Subtitles step for a project
- **THEN** the app displays backend narration preview, provider/readiness issues, segment generation controls, segment regeneration controls, subtitle export controls, and burned-in subtitle readiness for the selected project

#### Scenario: Narration preview blocked state is normal tab content

- **WHEN** the operator opens the Narration/Subtitles step before narration audio has been generated
- **THEN** the backend returns a structured blocked preview payload without a route-level failure and the frontend displays the missing-audio guidance inside the step

#### Scenario: Render stage uses route-backed production workflow

- **WHEN** the operator opens the Render step for a project
- **THEN** the app presents an explicit package-request, external-authoring, import, approval, render, assessment, and review sequence with one lifecycle-valid primary next action and labeled supporting evidence

#### Scenario: Outputs stage exposes consumable deliverables

- **WHEN** the operator opens the Review & Publish step with a successful discovered render
- **THEN** the app displays labeled technical-render, review-candidate, publish-candidate, stale-assessment, and decision history metadata, embeds the selected video and captions when available, and offers download and copy-project-relative-path actions without duplicating Render's mutation workflow

#### Scenario: Script owns a blocker while Storyboard is selected

- **WHEN** a blocking Script review flag is reported while the operator is inspecting Storyboard and that flag prevents the Storyboard approval
- **THEN** Script shows “Review required,” Storyboard shows “Waiting for Script,” and Storyboard remains selected
- **AND** the same waiting label appears on other editorial tabs whose approval is blocked by that flag

#### Scenario: Several tabs own blockers

- **WHEN** the current projection contains supported blockers owned by more than one stage
- **THEN** the navigator identifies each distinct owner and each waiting stage identifies its relevant owners
- **AND** a stage with both local work and external prerequisites communicates both

#### Scenario: The selector is collapsed during active rendering

- **WHEN** the workflow selector is collapsed and the current project has a supported blocker and an observed render attempt
- **THEN** the selector shows the selected stage, a text attention cue for blocker ownership, and the independent render status
- **AND** the disclosure and the tabs inside it remain operable from the keyboard when the selector is opened

### Requirement: Shell workflow progression is projected from current domain evidence
The local backend SHALL project the canonical ordered shell stages from current source approval, active editorial artifacts, editorial approvals, narration readiness, render workflow, output evidence, and relevant persisted failure or stale state. Authoritative project list, open, select, resume, and readiness responses SHALL use the same projection and SHALL NOT depend on raw manifest stage keys matching shell stage identifiers.

Authoritative workflow readiness SHALL include a structured recovery destination for each supported blocker with an established owner. Each destination SHALL identify the owner stage and include a section when one is known. The shell SHALL preserve the distinction between domain readiness and recovery destinations.

#### Scenario: Approved sources resume at editorial import
- **WHEN** a project has a current source approval and no active editorial artifact bundle
- **THEN** the shell reports Sources complete and resumes at Research Brief with guidance to generate and import the artifact bundle

#### Scenario: Imported bundle resumes at Research Brief
- **WHEN** a project has current approved sources and a valid active research/script/storyboard artifact bundle without a current research approval
- **THEN** the shell reports Research Brief as the current resume stage even when the manifest registers the bundle under a producer-oriented `artifacts` stage

#### Scenario: Editorial approvals advance in order
- **WHEN** the active bundle is ready and Research Brief, Script, or Storyboard receives its current approval
- **THEN** the projection advances the resume stage to Script, Storyboard, or Narration/Subtitles respectively

#### Scenario: Blocking review flag keeps editorial recovery visible
- **WHEN** an active artifact bundle contains an unresolved blocking review flag
- **THEN** the shell resumes at the earliest affected editorial review stage, displays the blocker, and does not enable approval that the artifact service rejects

#### Scenario: Reopen preserves projected progression
- **WHEN** an operator closes and reopens or reloads a project after source approval, artifact import, or editorial approval
- **THEN** the backend recomputes the same resume stage and readiness from durable domain state

#### Scenario: Partial downstream read preserves earlier progression
- **WHEN** a later-stage dependency is unavailable while source, artifact, or approval state remains readable
- **THEN** the shell preserves the readable earlier-stage projection and marks only affected later stages unavailable or blocked

The separate manifest-discovery response SHALL identify workflow status as pending and SHALL NOT claim authoritative progression. The existing authoritative project-list contract and source-read/initialization ordering SHALL remain unchanged.

#### Scenario: Discovery and authoritative listing have explicit separate contracts
- **WHEN** a caller uses manifest discovery instead of the existing canonical project-list route
- **THEN** discovery returns pending workflow state without full readiness reads, while canonical list/open/select/resume/readiness continue to agree on authoritative progression

#### Scenario: Editorial flags identify their affected artifacts

- **WHEN** an unresolved blocking editorial flag identifies its affected artifact
- **THEN** readiness identifies that artifact’s review stage and review flags as the recovery destination
- **AND** editorial readiness blocked by the same bundle approval gate carries the relevant flag destinations

#### Scenario: Stale source approval has a Sources destination

- **WHEN** current source readiness reports stale approval
- **THEN** the Sources card and editorial cards blocked by stale source approval identify Sources approval as the destination
- **AND** a later projection reporting current source approval clears that destination while retaining any remaining editorial work

#### Scenario: Narration waits for an editorial approval

- **WHEN** Narration & Subtitles reports a missing, stale, invalid, or superseded Script approval as a generation prerequisite, or a missing or stale Storyboard approval as a pacing prerequisite
- **THEN** Narration readiness identifies the corresponding Script or Storyboard approval section

#### Scenario: The owner is unknown

- **WHEN** a readiness issue has no supported owner evidence or an older dashboard payload omits recovery destinations
- **THEN** the shell presents its existing readiness and diagnostic guidance without inferring an owner

## ADDED Requirements

### Requirement: Blocked stage guidance opens the owning recovery section

The shell SHALL offer an explicit recovery action from affected stage guidance for each distinct supported destination. Selecting an action SHALL open the owner tab, focus the referenced section when present, and fall back to the owner panel when the section is absent. Workflow refreshes SHALL update the indicators and links while preserving explicit inspection and the existing progression rules.

#### Scenario: Keyboard activation opens Script review

- **WHEN** an operator activates the Script recovery action from Storyboard using the keyboard
- **THEN** the shell opens Script and focuses the review flags section once it is available
- **AND** opening the destination performs only reads

#### Scenario: The owner section is absent

- **WHEN** a recovery action opens its owner tab but refreshed evidence omits the target section
- **THEN** focus moves to the owner panel and the current stage guidance is available

#### Scenario: Resolving a flag clears its ownership indicators

- **WHEN** a subsequent authoritative refresh shows the final blocking Script flag has been resolved
- **THEN** the shell clears the ownership and waiting indicators and links derived from that flag, including the collapsed cue if no supported blockers remain
- **AND** the refresh preserves the operator’s current selection under the existing progression rules
