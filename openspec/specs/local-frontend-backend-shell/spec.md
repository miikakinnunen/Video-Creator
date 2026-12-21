# local-frontend-backend-shell Specification

## Purpose
TBD - created by archiving change local-frontend-backend-shell. Update Purpose after archive.
## Requirements
### Requirement: Local backend exposes typed orchestration routes

The system SHALL provide a local Fastify backend with typed request and response contracts for operating projects through the existing workspace, provider, source, asset, artifact, handoff, and approval services.

#### Scenario: Project list and create routes use workspace state

- **WHEN** the frontend requests the project list or creates a project through the backend
- **THEN** the backend returns typed project summaries and creation results derived from the workspace service

#### Scenario: Provider and workflow routes return read-only configuration state

- **WHEN** a project dashboard requests provider and stage readiness data
- **THEN** the backend returns the current provider selection and workflow readiness without requiring the frontend to read project files directly

#### Scenario: Source asset artifact and approval routes delegate to services

- **WHEN** the frontend retries a source, removes a source, pastes replacement text, uploads screenshot metadata, imports artifacts, edits artifacts, approves a stage, or requests regeneration
- **THEN** the backend performs the action through the corresponding existing service and returns a typed success, validation, or recovery response

### Requirement: Frontend opens to project browser

The system SHALL load the Vite/React app into a professionally structured project browser as the first screen, allowing operators to create, select, reopen, and resume projects through one unambiguous primary action per project.

#### Scenario: Initial app view lists available projects

- **WHEN** an operator opens the local app
- **THEN** the first visible view is a project browser with available projects and create/open controls

#### Scenario: Project rows communicate workflow progress

- **WHEN** the project browser has current authoritative workflow state for a loadable project
- **THEN** its structured row or card identifies the project title, current or last valid workflow step, stage progress, last update, and one clearly labeled resume action without duplicating the project in separate control lists

#### Scenario: Project selection opens before readiness completes

- **WHEN** an operator selects a project with a valid manifest and its authoritative readiness read remains pending
- **THEN** the app opens that project's workspace with title, stage navigation, and an accessible checking status while the read remains pending
- **AND** the app presents no recommended or completed stage based only on manifest metadata

#### Scenario: Project switching preserves explicit selection

- **WHEN** an operator switches from one project to another
- **THEN** the app loads metadata and readiness for the newly selected project and clears visible state owned by the previous project

Initial loading SHALL use lightweight manifest discovery without awaiting full domain workflow projection. Discovery-only cards SHALL explicitly show pending workflow status, title/update metadata and one Open project action, without fabricated stage labels or completed-stage counts. Card failures SHALL remain recoverable without hiding other projects. Automatic discovery SHALL NOT launch a full-workspace fan-out of expensive status reads. Project/request-generation guards SHALL prevent older results from overwriting newer authoritative state.

The default shell SHALL use a typed project-entry read backed by validated workspace metadata. That read SHALL support opening the workspace without invoking or awaiting domain workflow projection. The shell SHALL request the canonical dashboard separately to obtain current authoritative readiness and its recommended stage. Until the required evidence is available, readiness-dependent actions SHALL remain unavailable. Independently readable stage content SHALL remain inspectable.

#### Scenario: A delayed workflow does not hide discovered projects

- **WHEN** one discovered project's workflow reader is deferred and another project has a valid manifest
- **THEN** both cards become visible through initial discovery without invoking or awaiting either full workflow reader, with explicit pending status and usable Open project actions

#### Scenario: Pending project resumes at its authoritative stage

- **WHEN** an operator opens a discovery-only card, makes no explicit stage selection, and the current dashboard read succeeds
- **THEN** the shell presents current readiness and selects the backend-reported stage

#### Scenario: A stage remains inspectable while readiness is pending

- **WHEN** the operator selects a stage before the canonical dashboard response arrives
- **THEN** the shell shows independently available stage content and keeps actions without current prerequisite evidence unavailable
- **AND** the canonical response updates workflow guidance while preserving the operator's selected stage and package-task context

#### Scenario: A project entry failure remains local

- **WHEN** the lightweight project-entry read fails or the manifest is missing or invalid
- **THEN** that project exposes scoped recovery on the browser while other discovered projects remain visible and operable

#### Scenario: Older responses cannot regress current progress

- **WHEN** an older discovery, entry, or dashboard response arrives after a newer dashboard or mutation result or project switch
- **THEN** project identity and request-generation checks preserve newer authoritative progress and explicit selection, and a metadata refresh does not replace authoritative progress with pending state

Open/create success and failure responses SHALL respect navigation request ownership. Returning to the browser or starting newer navigation SHALL invalidate older navigation responses. Stale responses SHALL NOT replace the selected workspace, clear newer pending work or attach errors to another project. A late completed creation SHALL be reconciled into its project card without reclaiming navigation.

#### Scenario: Later project opening owns navigation

- **WHEN** opening A is followed by opening B, B succeeds, and an entry or readiness response for A arrives later
- **THEN** B remains selected and A cannot replace its workspace, stage, or package-task selection

#### Scenario: An obsolete failure cannot clear newer work

- **WHEN** an older open/create request fails while newer navigation is pending or after returning to the browser
- **THEN** it cannot clear the newer request's pending state or overwrite current error/navigation state

#### Scenario: Late creation reconciles without navigating

- **WHEN** a project creation finishes after the operator has started newer navigation
- **THEN** the created project is retained in browser data without replacing the newer selected project

The project-entry and background dashboard reads SHALL have abortable observation deadlines and checking feedback in their respective surfaces. The browser SHALL grant the initial background dashboard read and each retry of it 32 minutes from the start of that observation. After a background dashboard failure or expiry, the mounted workspace SHALL retain the current context and offer a fresh read of that project's dashboard.

#### Scenario: Background readiness can finish after the former opening deadline

- **WHEN** the current background dashboard read is still pending after 12 minutes and succeeds before its 32-minute deadline
- **THEN** the browser keeps waiting while the workspace is usable and applies the authoritative result when it arrives

#### Scenario: Background readiness stalls and can be retried

- **WHEN** the background dashboard read reaches its browser deadline
- **THEN** the shell aborts the observation, reports that the browser stopped waiting, and offers a read-only retry in the workspace
- **AND** retry retains the open project and explicit stage selection, starts a new canonical dashboard read, and suppresses any late result from the expired read

#### Scenario: Dashboard retry after creation reopens the existing project

- **WHEN** project creation is confirmed and the subsequent dashboard read fails or expires
- **THEN** the created project remains available and recovery reads the existing project dashboard by ID without resubmitting creation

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

Ordinary stage entry and explicit stage refresh SHALL use bounded, abortable reads and report a delayed check, a failed read, or fresh evidence for the current stage selection. Retained evidence SHALL indicate when it may be stale while preserving existing prerequisites for actions that require current authority.

#### Scenario: Slow stage evidence arrives within the observation budget

- **WHEN** a stage read passes the delayed-feedback threshold and succeeds before its deadline
- **THEN** the panel reports that it is still checking and then shows current evidence and restores the refresh control

#### Scenario: Stage refresh stalls after the dashboard succeeds

- **WHEN** an explicit refresh obtains a current dashboard but the stage read exceeds its browser deadline
- **THEN** the shell applies the successful dashboard observation in its current context, keeps previously readable stage evidence visible with a freshness indication, and offers a read-only retry for the affected stage evidence

#### Scenario: A stage selection supersedes a pending read

- **WHEN** the operator changes the project, tab, or selected package task while a stage read is pending
- **THEN** the shell aborts the obsolete stage scope and any late success, failure, or delayed message cannot alter the newer view or clear its pending state

#### Scenario: A Storyboard resource stalls

- **WHEN** one Storyboard evidence resource exceeds its observation budget while an independent sibling succeeds
- **THEN** the successful evidence stays readable, the stalled resource has a recoverable read outcome, and loading settles

Inspection-bearing Render and Review & Publish evidence reads, package-action readiness refreshes and terminal evidence refreshes SHALL grant a 30-minute 15-second browser observation. A full dashboard observation and its retry SHALL grant 32 minutes. The shell SHALL distinguish a domain result, a typed backend deadline and a browser deadline, retain readable evidence, and offer the existing read-only retry. Light project and stage reads, ordinary Narration stage reads, and output-only reads SHALL retain their independent limits.

#### Scenario: Slow Render results reach the active view
- **WHEN** a current inspection-bearing read remains pending past the former 315-second browser deadline and returns ready or typed blockers within the new budget
- **THEN** the browser displays checking feedback while pending, applies the returned result, and keeps render launch gated by current readiness

#### Scenario: Backend expiry is visible before browser expiry
- **WHEN** an inspection-bearing request returns typed timeout evidence after reaching the backend budget
- **THEN** the shell shows the backend inspection failure and read-only retry, and preserves independently available resources

### Requirement: Local backend exposes renderer routes

The system SHALL provide local backend routes for aggregate render-stage state, render preflight, asynchronous render start, durable render status, current-attempt observation, render logs, and output discovery using typed request and response contracts.

#### Scenario: Render routes delegate to renderer service

- **WHEN** the frontend requests aggregate render state or preflight, starts a render, reads render status or current-attempt observation, reads logs, or discovers outputs
- **THEN** the backend delegates to the renderer service and returns typed success, warning, blocking issue, unavailable-subresource, or recovery responses without inspecting render file layout in the route handler

#### Scenario: Missing renderer dependency returns unavailable response

- **WHEN** a render or output route is called on an explicitly constructed shell whose renderer service is not configured
- **THEN** the backend returns a typed unavailable response rather than pretending rendering is available

#### Scenario: Shell smoke tests cover renderer state

- **WHEN** backend route and frontend workflow smoke tests run
- **THEN** they cover default-startup preflight reachability, asynchronous render start and status display, partial-state handling, log display, failure recovery, discovered previous output display, and no-outputs-yet state

### Requirement: Default local startup constructs the production render runtime

The system SHALL construct and inject the production render-package lifecycle and storyboard renderer when the backend is started through the default local startup path.

#### Scenario: Default startup exposes real renderer preflight

- **WHEN** the local backend starts with a valid workspace and the Render tab requests preflight
- **THEN** the route delegates to the production renderer and returns package, approval, timeline, tool, and disk readiness rather than `renderer-unavailable`

#### Scenario: Missing local tool is actionable workflow state

- **WHEN** default startup can construct the renderer but the repository-pinned HyperFrames runtime, browser/Chrome, FFmpeg, FFprobe, or required disk space is unavailable
- **THEN** preflight returns a typed blocking issue with detected path/version state and setup or recovery guidance rather than treating the renderer service as absent

#### Scenario: Injected shell may omit renderer explicitly

- **WHEN** a focused test or alternate shell constructs the backend without a renderer dependency
- **THEN** renderer routes retain the typed unavailable response and do not pretend production startup wiring exists

### Requirement: Render stage read model preserves partial state

The system SHALL expose a typed render-stage read model whose preflight, attempt status, logs, and successful outputs can each be represented as available, blocked, empty, or unavailable without one failed subread discarding the others.

#### Scenario: One failed subread preserves available state

- **WHEN** preflight cannot be computed but durable attempt status, logs, or previous successful outputs are readable
- **THEN** the backend returns those available resources alongside a typed preflight failure and the frontend displays them

#### Scenario: Operator sees typed progress and recovery

- **WHEN** an attempt is queued, executing, interrupted, failed, or succeeded
- **THEN** the Render tab displays its current stage, operator-facing status or recovery guidance, expandable chronological logs, and previous successful output without showing raw transport JSON

#### Scenario: Start response supports polling

- **WHEN** an operator starts a render whose preflight is ready
- **THEN** the backend returns the durable queued attempt promptly and the frontend can observe that attempt with bounded, recoverable reads until it reaches a terminal state

The aggregate render-stage read SHALL surface bounded preflight failure or busy state without discarding independently readable attempt/log/output evidence. Production-workflow resources required for package/readiness refresh SHALL also settle or return independently bounded typed failure so they cannot leave the frontend waiting indefinitely behind another aggregate.

#### Scenario: Preflight deadline preserves prior output
- **WHEN** preflight times out or reports busy while prior output, status and logs remain readable
- **THEN** the route/client/UI expose those resources with the named retryable readiness failure and keep Start render disabled

#### Scenario: Workflow resource stalls after package success
- **WHEN** a production-workflow resource required for the post-mutation refresh cannot settle within its documented inspection budget
- **THEN** it returns typed failure while other settled package/render evidence remains available and the frontend can retry inspection without repeating the mutation

### Requirement: Source issues are actionable from the UI

The system SHALL show source issue cards with route-backed actions for retry, remove, paste text, record screenshot metadata, and continue-with-warning. The existing screenshot metadata control SHALL explicitly state that it does not upload image bytes or assign final-video scene media.

#### Scenario: Source issue card exposes available recovery actions

- **WHEN** a captured source has a warning or blocking issue
- **THEN** the Sources tab shows an issue card with only the actions allowed by source state

#### Scenario: Source recovery action updates project state

- **WHEN** an operator chooses retry, remove, paste text, record screenshot metadata, or continue-with-warning on a source issue
- **THEN** the backend applies the selected source operation and the frontend refreshes the source issue state

### Requirement: Local shell exposes complete source workflow routes

The local backend SHALL expose typed source workflow routes for discovery, manual URL intake, capture, readiness reads, readiness approval, and existing per-source recovery actions.

#### Scenario: Source read route is available in local startup

- **WHEN** the local backend is started through the default local startup path
- **THEN** `GET /api/projects/:projectId/sources/issues` returns source workflow state from the injected source service instead of `501`

#### Scenario: Discover route delegates to source service

- **WHEN** the frontend posts to `/api/projects/:projectId/sources/discover` with an optional query override
- **THEN** the backend delegates to source discovery and returns discovered records or structured provider/configuration issues

#### Scenario: Manual URL route delegates to source service

- **WHEN** the frontend posts a manual URL to `/api/projects/:projectId/sources/manual-url`
- **THEN** the backend delegates to manual URL intake and returns added, duplicate, invalid-url, or project failure state without mutating unrelated sources

#### Scenario: Capture route delegates to source service

- **WHEN** the frontend posts to `/api/projects/:projectId/sources/capture` with no source IDs or a selected source ID list
- **THEN** the backend delegates to source capture and returns captured source states and recoverable issues

#### Scenario: Approve readiness route delegates to source service

- **WHEN** the frontend posts to `/api/projects/:projectId/sources/approve-readiness`
- **THEN** the backend delegates to source readiness approval and returns the persisted approval tied to the current source collection

### Requirement: Sources tab drives the source workflow

The frontend Sources tab SHALL let an operator discover sources, add manual URLs, capture pending sources, approve the current source set, and recover source issues using route-backed controls.

#### Scenario: Render empty but available source workflow

- **WHEN** source workflow state loads successfully with zero source records
- **THEN** the Sources tab shows the workflow controls and an empty-source state without showing a route failure or claiming source issues are present

#### Scenario: Render provider configuration issue

- **WHEN** discovery returns a provider-invalid result such as missing `BRAVE_SEARCH_API_KEY`
- **THEN** the Sources tab displays the provider/configuration issue near discovery controls and preserves any existing source rows

#### Scenario: Discover using project query by default

- **WHEN** an operator clicks Discover sources without entering a query override
- **THEN** the frontend calls the discover route and the backend uses the project manifest source value as the query

#### Scenario: Add manual source URL

- **WHEN** an operator enters a manual URL and clicks Add source URL
- **THEN** the frontend calls the manual URL route and refreshes source workflow state after the operation completes

#### Scenario: Capture pending sources

- **WHEN** an operator clicks Capture pending sources
- **THEN** the frontend calls the capture route, shows pending/action-disabled state while it runs, and refreshes source workflow state after completion

#### Scenario: Approve current source set

- **WHEN** source readiness has active source records ready for downstream work and the operator clicks Approve sources
- **THEN** the frontend calls the approve-readiness route and displays the returned approval state after refresh

#### Scenario: Do not show empty issues after load failure

- **WHEN** loading source workflow state fails with a transport or backend error
- **THEN** the Sources tab displays the error state and does not also render "No source issues"

### Requirement: Artifacts can be imported and edited inline

The system SHALL allow operators to import, validate, view, edit, and annotate research brief, script, and storyboard artifacts through the local shell.

#### Scenario: Artifact import validation is visible

- **WHEN** an operator imports an artifact set or handoff output
- **THEN** the app displays the backend validation result and does not present invalid content as active workflow state

#### Scenario: Imported artifact set is visible for review

- **WHEN** a project has a valid active research/script/storyboard artifact set
- **THEN** the Research Brief, Script, and Storyboard tabs display stage-specific artifact content from the active set without requiring the operator to inspect `active.json`

#### Scenario: Active artifact route returns shell read model

- **WHEN** the frontend reads active artifacts for a project with a valid active artifact set
- **THEN** the backend returns a shell read model containing `artifacts`, `approvals`, and `handoffs` arrays rather than the raw artifact service load result

#### Scenario: Research brief fields are reviewable

- **WHEN** the Research Brief tab loads an active artifact set
- **THEN** the tab displays editable research summary fields and any validation or review issues relevant to the research brief stage

#### Scenario: Script fields are reviewable

- **WHEN** the Script tab loads an active artifact set
- **THEN** the tab displays editable script section fields for the required explainer sections and any validation or review issues relevant to the script stage

#### Scenario: Storyboard fields are reviewable

- **WHEN** the Storyboard tab loads an active artifact set
- **THEN** the tab displays editable storyboard scene fields for supported scene text fields and any validation or review issues relevant to the storyboard stage

#### Scenario: Inline edit persists through artifact service

- **WHEN** an operator edits an approved editable field or stage note in the Research Brief, Script, or Storyboard tab
- **THEN** the backend persists the edit through the artifact model and the refreshed stage view shows the updated value

#### Scenario: Artifact import success is visible

- **WHEN** an operator imports a valid artifact set from pasted JSON
- **THEN** the frontend displays a successful import message with the active version and refreshes artifact review state

### Requirement: Approval and regeneration actions use workflow contracts

The system SHALL expose approval state and request-regenerate controls that use the approval workflow and agent handoff contracts.

#### Scenario: Approval control reflects artifact readiness

- **WHEN** a stage artifact is ready for review
- **THEN** the app enables approval controls using approval workflow state returned by the backend

#### Scenario: Ready imported artifacts can be approved from review tabs

- **WHEN** Research Brief, Script, or Storyboard artifact content is ready and has no current approval
- **THEN** the corresponding review tab enables approval with the current artifact version and stage-specific artifact hash supplied by the shell read model

#### Scenario: Regeneration request creates handoff work

- **WHEN** an operator requests regeneration for a supported stage
- **THEN** the backend records the approval workflow action and creates or updates the corresponding handoff request according to the existing handoff contract

### Requirement: Recovery states guide operator choices

The system SHALL detect and display external file changes, stale stage state, validation failures, and corrupted metadata states with guided recovery choices.

#### Scenario: External file changes surface before destructive actions

- **WHEN** backend project state indicates external edits or stale data
- **THEN** the frontend displays the recovery state and requires an explicit supported recovery choice before continuing affected actions

#### Scenario: Corrupted metadata routes return guided choices

- **WHEN** a project has corrupted or invalid metadata detected by existing validators
- **THEN** the backend returns a typed recovery response and the frontend shows available guided choices rather than failing silently

### Requirement: Shell behavior has smoke workflow coverage

The system SHALL include focused backend route and frontend workflow smoke tests for the local shell.

#### Scenario: Backend route smoke tests cover core route groups

- **WHEN** the backend route tests run
- **THEN** they cover project switching inputs, source issue actions, provider reads, artifact import validation, inline artifact edits, approval state, and recovery responses

#### Scenario: Frontend workflow tests cover operator-visible states

- **WHEN** the frontend workflow tests run
- **THEN** they cover project browser selection, stage tab navigation, source issue cards, provider display, inline artifact editing, approval/regeneration state, artifact import validation, and recovery display

### Requirement: Narration stage exposes one current workflow read model
The system SHALL expose and render one narration-stage read model containing segment audio validity, measured duration, timing quality and cue count, active exports, invalidations, warnings, readiness, last successful action, effective scene pacing policy and its current/stale/blocked state, a machine-readable recommended next action, typed source-bound references for optional transition review, and omitted-pause outcomes. The stage SHALL load boundary candidates and saved decisions through the dedicated review operation when the user opens a transition. Current coherent omitted-pause successors SHALL remain eligible for package/render progression; the stage SHALL distinguish optional pacing improvement from hard prerequisites. The stage SHALL expose backend eligibility and the original timed passage for a reviewable wording and sentence-break decision, together with the proposed break in the approved script and the corresponding observed passage. Blocking failures and non-blocking caption-correction warnings SHALL have distinct presentation; identical diagnostic identities SHALL appear once without hiding distinct words or timestamps. Existing stale-script narration regeneration, timing-generation recovery and optional versus required numeric pronunciation presentation SHALL remain available; boundary review SHALL NOT replace those recovery actions or require confirmation of resolved words.

#### Scenario: Read current narration workflow
- **WHEN** the Narration/Subtitles tab loads or refreshes after an action
- **THEN** the backend returns the complete current stage model and the frontend renders mutually consistent segment, timing, export, and readiness state

#### Scenario: Display legacy recovery
- **WHEN** the stage model contains metadata-only legacy narration
- **THEN** the frontend identifies it as non-renderable and presents the production regeneration action instead of showing the stage complete

#### Scenario: Listen to a caption correction
- **WHEN** an operator selects **Listen to original audio** on a current caption correction with verified source support
- **THEN** the shell plays a bounded excerpt from that original registered recording around the measured interval
- **AND** opening or playing the excerpt records no approval, and a stale warning cannot load audio from a different narration version

#### Scenario: Listen to a blocking caption mismatch
- **WHEN** a current caption blocker identifies a measured interval in the original registered narration
- **THEN** the shell offers **Listen to original audio** on that blocker and preserves the playback control when duplicate reports of the blocker are merged
- **AND** playback leaves the blocker and all review state intact, and stale preview IDs cannot load audio from a different narration version

#### Scenario: Accept the approved wording of a measured caption mismatch
- **WHEN** a bounded nonnumeric wording mismatch has current measured word support and lacks enough exact context for automatic correction
- **THEN** the shell enables **Accept approved wording** after the operator plays the complete excerpt
- **AND** that decision applies only to the same approved script and original alignment when captions are refreshed, without changing audio or raw recognition
- **AND** changed numeric meaning and negation remain ineligible, and accepted words do not supply automatic anchor or cut evidence

#### Scenario: Confirm an equivalent numeric representation
- **WHEN** an eligible measured caption blocker differs in presentation and the app verifies identical numeric meaning and surrounding lexical wording
- **THEN** the shell enables **Confirm equivalent number** after the operator plays the complete excerpt
- **AND** refresh can use that source-bound decision without regenerating audio or repeating editorial approvals

#### Scenario: Formatting failure has distinct recovery guidance
- **WHEN** current verified audio has a durable caption formatting blocker
- **THEN** the stage recommends reviewing the caption failure rather than treating missing formatted cues as proof of missing speech alignment, and exposes affected segment/cue, meaningful timing measurements and remediation

#### Scenario: Alignment genuinely requires generation
- **WHEN** speech alignment is missing or bound to superseded audio without a current formatting blocker
- **THEN** the stage continues to recommend timing generation and distinguishes that prerequisite from a rejected display allocation

#### Scenario: Pause policy changes after restart
- **WHEN** the default production pause changes and the operator refreshes the narration stage
- **THEN** the stage identifies the pacing mismatch and recommends timeline regeneration from existing narration rather than TTS generation

#### Scenario: Show the actual boundary failure once
- **WHEN** pacing fails on an incoming word with unsupported reference, runtime setup, endpoint uncertainty, crop disagreement or ambiguous quiet intervals
- **THEN** the stage identifies the actual scene/section/segment/word and recovery category, separates caption warnings, and does not report the first scene as the owner of an unrelated later failure


#### Scenario: Preserve stale-script narration recovery
- **WHEN** existing verified audio and exports belong to a superseded script version
- **THEN** the stage recommends explicit narration generation and enables that action before downstream timing/timeline preparation

#### Scenario: Older timing needs current numeric authority
- **WHEN** current pronunciation plans/choices pass validation but persisted timing predates the required numeric reconciliation format
- **THEN** the stage reports missing current timing and offers Generate subtitle timing, which reuses only current valid cached alignment, without requiring per-word pronunciation confirmation

#### Scenario: Resolved pronunciation remains optional
- **WHEN** an occurrence has a resolved reading and no current occurrence-specific blocker or stale decision
- **THEN** its pronunciation controls are labeled optional; an unresolved interpretation or genuine recording-specific issue is highlighted for its exact occurrence without marking unrelated resolved words as requiring confirmation

#### Scenario: Review a proposed sentence break in Narration
- **WHEN** an eligible caption blocker has one current proposed measured sentence break and needs listening review
- **THEN** Narration shows the observed and proposed passages with their breaks, plays the original excerpt across the mismatch and break, and enables **Confirm wording and sentence break** after full playback
- **AND** saving shows that the decision is ready to apply with **Refresh captions from existing alignment**, and stale candidates or replies cannot save or activate a decision for a changed source

#### Scenario: Show ordinary recovery for an ineligible break
- **WHEN** the backend cannot locate one safe reviewable passage or cannot serve its full original preview
- **THEN** Narration explains the issue and offers **Retry subtitle timing** while retaining scoped segment regeneration for incorrect speech

### Requirement: Narration actions surface outcomes and invalidation
The system SHALL return an action outcome plus the refreshed narration-stage model for every successful narration mutation and SHALL display what changed and what must happen next. It SHALL offer an explicit secondary refresh of source captions from current cached alignment without requesting TTS or speech-recognition inference, and SHALL retain ordinary timing generation as a separate action.

#### Scenario: Reach workflow actions before reviewing pronunciation
- **WHEN** the operator opens Narration
- **THEN** narration generation, subtitle timing, cached caption refresh, subtitle export, timeline generation and readiness controls are grouped above the diagnostics and optional pronunciation checks, subject to their ordinary prerequisites

#### Scenario: Show timing success and export invalidation
- **WHEN** production timing is regenerated successfully
- **THEN** the frontend displays the success timestamp, states that subtitle exports and the production timeline were invalidated, and recommends subtitle export

#### Scenario: Show segment regeneration consequences
- **WHEN** one segment audio is regenerated successfully
- **THEN** the frontend identifies the segment, displays the new measured duration, and recommends timing regeneration while showing downstream artifacts as stale

#### Scenario: Gate actions by prerequisites
- **WHEN** an action's required script approval, production audio, timing, or formatted cues are absent
- **THEN** the frontend disables or de-emphasizes that action and displays the prerequisite from the stage model

#### Scenario: Stage status follows current readiness
- **WHEN** earlier files exist but active audio, timing, exports, or timeline bindings are missing or stale
- **THEN** the frontend does not show narration complete and displays the current blocking reason and next action

#### Scenario: Subtitle failure remains distinct from earlier audio success
- **WHEN** subtitle generation is blocked after successful segment audio regeneration
- **THEN** the UI labels the earlier success by its operation and presents the current subtitle failure with segment/cue identifiers, meaningful available/required time and actionable remediation without displaying the blocked action as successful

#### Scenario: Retry is explicit and honest
- **WHEN** a persistent formatting blocker is displayed
- **THEN** reviewing that failure is the primary guidance, timing retry remains an available secondary action when audio prerequisites hold, and the UI explains that an unchanged retry may reproduce the failure

#### Scenario: Reload retains actionable blocked state
- **WHEN** the operator reloads or refreshes a narration stage with a durable caption failure
- **THEN** the stage still exposes the same blocker and recovery, remains incomplete despite historical successful files or actions, and renders safely when optional duration fields are absent

#### Scenario: Successful recovery updates guidance
- **WHEN** caption generation succeeds after a formatting failure
- **THEN** the refreshed stage clears the failed-caption guidance and recommends subtitle export followed by timeline generation as those current prerequisites become available

#### Scenario: Refresh captions from unchanged alignment
- **WHEN** current verified audio and reusable raw alignment exist and the operator chooses Refresh captions from existing alignment
- **THEN** the existing timing route selects reuse-current, returns corrected source-caption state and downstream invalidation, and invokes neither TTS nor Whisper

#### Scenario: Cached refresh prerequisite is missing
- **WHEN** reusable alignment is missing or stale
- **THEN** the refresh action explains that prerequisite and normal timing generation remains the relevant recovery without silently changing the selected operation

#### Scenario: Automatically corrected recognition is successful
- **WHEN** normal subtitle timing generation or explicit cached refresh resolves a qualifying anchor-span conflict
- **THEN** the existing route/command returns success and the Narration UI continues normal progression without a blocking error or extra approval, while exposing concise original/approved passage and interval details with a non-blocking listening warning

#### Scenario: Unresolved correspondence identifies its actual passage
- **WHEN** a conflict cannot satisfy the bounded reconciliation contract
- **THEN** the action and reload stage expose its original observed/approved passages, affected segment, available timing/anchor evidence, reason and relevant existing retry or segment-regeneration recovery without blaming a later matched word or instructing the operator to edit a correct script to fit recognition

### Requirement: Local backend exposes production workflow and quality routes
The system SHALL provide typed routes for aggregate production-workflow state, render-package request creation, render-package import, rerun guidance, package approval, quality assessment, representative evidence, baseline decisions, publish-review decisions, and representative sample execution by delegating to injected domain services.

#### Scenario: Aggregate workflow preserves independent resources
- **WHEN** package handoff state is unavailable or blocked but package preview, a prior technical output, or historical quality evidence remains readable
- **THEN** the backend returns each resource independently as available, blocked, empty, or unavailable without discarding readable siblings

#### Scenario: Package mutations delegate exact identities
- **WHEN** the frontend creates a package request, imports a task result, requests rerun guidance, or approves the displayed package
- **THEN** the backend delegates to the handoff, package, or approval service with exact project/task/package version and hash inputs and returns typed validation, conflict, or recovery state

#### Scenario: Quality mutations delegate exact identities
- **WHEN** the frontend starts assessment, accepts a frame baseline, or submits a publish review
- **THEN** the backend delegates to the quality service with exact displayed output, attempt, package, report, frame, baseline, and policy identities and returns typed current, stale, blocking, or accepted state

#### Scenario: Missing optional dependency is explicit
- **WHEN** a focused shell is constructed without package-workflow or quality dependencies
- **THEN** the related resource and mutation returns typed unavailable state while renderer and other readable workflow resources remain usable

### Requirement: Operator can complete render-package handoff and approval workflow
The system SHALL guide the operator through discovery and durable selection of existing handoffs, request creation, external skill invocation, selected-task status/import, rerun recovery, manifest-owned preview, and explicit approval of the exact current ready package without launching an AI agent, reading project files in the browser, or displaying transient state from another handoff.

#### Scenario: Backend prepares the exact package request
- **WHEN** current approved editorial, narration, caption, audio, and timeline inputs are eligible and explicit preparation has ensured current registry and ledger records
- **THEN** the aggregate workflow returns an exact backend-prepared `render-package` request containing exact registered editorial, timeline, narration, rich caption/export, verified audio, visual ledger, and asset registry declarations, bounded original-composition authorization, and the canonical `video-render-package.v1` manifest/report outputs for the frontend to submit unchanged

#### Scenario: Package request preparation is independently blocked
- **WHEN** required upstream evidence is missing, stale, failed, corrupt, unsupported for bounded authoring, or noncanonical
- **THEN** the aggregate workflow returns typed blocked request-preparation guidance while preserving other readable package, render, and quality resources

#### Scenario: Discover and select existing render-package handoff
- **WHEN** a project contains one or more existing render-package tasks
- **THEN** the aggregate and UI expose their validated summaries, allow explicit selection, and bind status, instruction, import, mutation feedback, and rerun actions to the selected task

#### Scenario: Restore selected handoff after refresh
- **WHEN** the operator refreshes stage data or reloads the browser with a project-valid selected task ID in the URL
- **THEN** every production-workflow read includes that task ID and the UI restores the same selected handoff without creating a new request

#### Scenario: Recommend a handoff without replacing explicit selection
- **WHEN** the Render tab loads without an explicit selected task
- **THEN** the aggregate recommends the newest valid non-imported render-package task, falling back to the newest valid task, while any later explicit operator selection remains authoritative

#### Scenario: Create request and show external invocation
- **WHEN** current upstream inputs unlock render-package preparation and the operator explicitly creates a request
- **THEN** the UI displays stable task status, declared inputs and manifest output, target `video-render-package` skill, and copyable external invocation guidance without claiming the agent is running

#### Scenario: Clear state when selecting another handoff
- **WHEN** an operator changes from handoff A to handoff B while A has loaded instructions, task overrides, operation issues, or mutation feedback
- **THEN** no A-scoped state remains visible under B while B's authoritative state loads, and any late A response is ignored

#### Scenario: Offer lifecycle-valid package actions
- **WHEN** the selected task is pending, recovery-required, imported, approved, or otherwise terminal
- **THEN** the UI identifies the next valid action, labels instruction generation as external guidance rather than execution, suppresses duplicate operations, and explains prerequisites for unavailable secondary actions

#### Scenario: Import valid selected package and preview evidence
- **WHEN** the operator imports completed output for the selected render-package handoff successfully
- **THEN** the UI retains that task selection, refreshes to the active package identity, and displays manifest-owned preview members, render settings, input identities, warnings, and attribution summary

#### Scenario: Resolved failed import shows exact selected-task recovery
- **WHEN** selected-task import returns a structured invalid or recovery-required result for stale upstream input or a missing, changed, unsafe, external, or undeclared package member, including through an HTTP-success response
- **THEN** the UI preserves the selected task and prior active package state, displays every exact affected input or member, and exposes rerun instructions for that same task

#### Scenario: Approve exact displayed package
- **WHEN** the previewed package is current and ready and the operator submits approval
- **THEN** the UI sends its exact package version and hash, displays the refreshed current approval, and unlocks rendering only for that identity

#### Scenario: Replacement package prevents stale approval
- **WHEN** package identity changes between preview and approval submission
- **THEN** the UI displays a typed conflict and requires refreshed preview rather than approving the replacement implicitly

#### Scenario: Workflow inspection does not perform preparation
- **WHEN** an operator opens or refreshes the production-workflow request resource for a project with missing preparable ledger/registry records
- **THEN** request inspection explains the explicit preparation action without initializing those records, mutating visual entries, or reserving a task

#### Scenario: Explicit creation prepares and revalidates
- **WHEN** the operator submits package-request creation for an eligible graphics-only project
- **THEN** the backend validates current approvals/timeline and submitted constraints, initializes missing records through domain services, rereads registrations, and creates only the resulting canonical complete handoff

#### Scenario: Stale browser request cannot bypass preparation
- **WHEN** submitted canonical input declarations or upstream context no longer match current project evidence
- **THEN** creation returns typed refresh/conflict guidance without publishing a misleading task or overwriting existing tasks

#### Scenario: Unresolved original graphics are authorable but not render-ready
- **WHEN** the ledger has current fulfilled evidence plus explicitly unresolved typography-only or generated-graphic requirements authorized by the approved storyboard
- **THEN** the shell allows explicit external authoring request creation and explains pending graphics while package sealing/import/render eligibility still requires complete current fulfillment

#### Scenario: Unsupported or failed visual work blocks authoring
- **WHEN** a required entry is failed, has invalid/tampered fulfillment, or is unresolved without a supported authorized original-composition treatment
- **THEN** request preparation returns the exact scene/requirement and public recovery action without silently substituting graphics or dropping coverage

#### Scenario: Default startup exposes preparation failures actionably
- **WHEN** domain preparation, dependency construction, or artifact registration is unavailable or fails
- **THEN** the default route/client/UI path returns typed preparation diagnostics and preserves independent prior package and task resources

The shell SHALL acknowledge successful import or approval as soon as the authoritative mutation result is received, bound to initiating project/task and known exact package identity, before dependent refresh completes. It SHALL distinguish mutation success, readiness checking, refresh failure and current ready state. Pending or unavailable readiness alone SHALL NOT be presented as failed authoring or require rerun. Genuine structured domain failures, identity conflicts and selected-task recovery SHALL remain visible. Start render SHALL require latest authoritative ready preflight for the displayed package, no active attempt and existing recovery guards; saved approval alone SHALL NOT enable it.

#### Scenario: Successful import precedes delayed refresh
- **WHEN** selected-task import succeeds but subsequent workflow/readiness reads remain pending
- **THEN** the UI immediately acknowledges that import succeeded, preserves selected-task and readable package evidence with freshness labels, explains readiness checking and suppresses obsolete rerun guidance caused only by pending data

#### Scenario: Successful approval precedes delayed refresh
- **WHEN** approval of the displayed exact package succeeds but readiness refresh is delayed
- **THEN** the UI immediately says approval was saved for that identity, shows readiness checking and leaves Start render disabled until current authoritative preflight succeeds

#### Scenario: Refresh failure offers inspection retry
- **WHEN** import or approval succeeded and dependent refresh times out, fails or returns unavailable/busy
- **THEN** the successful mutation acknowledgment remains visible with specific check/recovery guidance and a read-only retry that cannot import, approve, create a task, author a package or start rendering

#### Scenario: Ready retry enables only current package
- **WHEN** read-only retry returns current ready preflight and matching package/approval identities with no active attempt or blocking recovery
- **THEN** Start render becomes available without repeating import or approval

#### Scenario: Late refresh cannot change another context
- **WHEN** project, selected task, displayed package, navigation or request generation changes during mutation acknowledgment, readiness retry or dashboard reconciliation
- **THEN** obsolete success/failure cannot overwrite the new context, reclaim its tab, enable render from old evidence, or clear newer pending/error state

#### Scenario: HTTP success is not domain success
- **WHEN** import returns structured invalid or recovery-required state through a successful HTTP response
- **THEN** the UI retains exact selected-task failure and prior-package evidence without claiming successful import or replacing genuine recovery with readiness checking

### Requirement: Render-package handoff collection remains partially available
The local shell SHALL expose render-package handoff discovery and selected-task state as independently readable production-workflow resources so damaged task metadata cannot hide valid tasks or prior package evidence.

#### Scenario: Invalid task does not hide valid task choices
- **WHEN** one discovered render-package handoff is invalid while another is valid
- **THEN** the aggregate returns the valid task choice and typed diagnostics for the invalid entry without discarding current package preview, approval, render, or quality resources

#### Scenario: Explicit selection is not found
- **WHEN** the URL names a task that does not belong to the selected project or no longer exists
- **THEN** the aggregate returns typed selected-task not-found state, preserves the discoverable task collection and other production resources, and the UI requires a valid selection instead of silently creating a replacement

### Requirement: Operator can assess and review candidate quality
The system SHALL show the strongest honest candidate classification for each output and provide assessment, representative-frame review, warning disposition, baseline decision, and decision-specific publish-review controls derived from current backend evidence on the Render tab.

The frontend SHALL track execution and successful report publication as distinct states, SHALL bound tracking by elapsed time with capped backoff, and SHALL release only its owning parent action on every exit. Rejection and change requests SHALL use current exact report/output evidence and a non-blank explanation without imposing acceptance-only prerequisites.

#### Scenario: Technical render is not overstated
- **WHEN** a successful output has no current passing quality report
- **THEN** Render and Outputs label it as a technical render, show assessment status or recovery, and do not present publish acceptance as available

#### Scenario: Completed assessment reconciles automatically
- **WHEN** assessment succeeds and its new report is published immediately or after a short persistence delay
- **THEN** the Render tab keeps the action pending until it applies the authoritative report/classification or reports a bounded delayed-publication recovery, without requiring a manual refresh or continuing to present prior evidence as current

#### Scenario: Review candidate displays complete evidence
- **WHEN** automated quality assessment passes
- **THEN** the UI labels the exact output a review candidate and displays policy/version, measurements, findings, warnings, attribution, tool versions, and representative thumbnails with timestamps and scene identities

#### Scenario: Publish review explains decision prerequisites
- **WHEN** acceptance, rejection, or change request is not currently eligible
- **THEN** the UI lists the unmet prerequisites for that specific decision and directs the operator to the relevant baseline, checklist, warning, current-evidence, or reason control

#### Scenario: Partial quality state remains recoverable
- **WHEN** assessment or one evidence read fails while the technical output, prior report, frames, or decision history remains readable
- **THEN** the UI preserves readable evidence, shows typed primary recovery, keeps raw diagnostics expandable, and does not render raw transport JSON

#### Scenario: Representative frames load once per assessment
- **WHEN** frame responses for one assessment resolve at different times while the component rerenders
- **THEN** each unique frame endpoint is requested at most once until explicit retry, resolved frames are committed in a batch, and requests for a replaced report are cancelled or ignored

#### Scenario: Production-duration running assessment remains truthful
- **WHEN** a selected exact assessment remains queued or running for 30 seconds within the execution budget
- **THEN** Render continues tracking its actual state, suppresses duplicate start, and automatically applies only the authoritative report bound to that assessment when it succeeds

#### Scenario: Tracking budget exhausts before execution finishes
- **WHEN** execution tracking reaches its elapsed budget with the assessment still queued or running
- **THEN** the UI reports the last-known state without claiming success, marks any previous report as prior evidence, clears its owned parent busy state, and enables resume or refresh without starting another job

#### Scenario: Publication budget starts after genuine success
- **WHEN** an assessment is succeeded but its exact authoritative report is not yet readable
- **THEN** a separate bounded publication reconciliation starts, retains truthful publication-pending state, and either applies the matching report or exposes enabled delayed-publication recovery with the assessment identity

#### Scenario: Terminal failure releases owned loading
- **WHEN** the tracked assessment fails, is interrupted, or its read fails
- **THEN** the UI shows the actual terminal or read-failure recovery, releases its owned global and local busy state, and preserves prior readable technical output and evidence

#### Scenario: Obsolete action cannot clear or overwrite newer work
- **WHEN** navigation, unmount, project/output replacement, or a newer action supersedes tracking before an old response completes
- **THEN** old reads are aborted or ignored, their owner is released without clearing a newer busy token, and they cannot apply stale report or classification state

#### Scenario: Failed current report permits negative review
- **WHEN** the current exact technical-render report has blocking findings and the reviewer supplies a non-blank rejection or change-request reason
- **THEN** the corresponding negative control is eligible and submits exact evidence while acceptance remains unavailable
- **AND** the recorded negative-decision response retains the failed report's `technical-render` classification rather than promoting it to `review-candidate`

#### Scenario: Negative review still guards missing and stale evidence
- **WHEN** a report is missing or stale, or a negative decision reason is blank
- **THEN** the UI identifies those specific missing prerequisites and submits no decision regardless of candidate classification

### Requirement: Render attempt presentation distinguishes progress from outcome

The system SHALL derive labeled operator-facing render status from attempt lifecycle state and SHALL treat internal stages as live progress only while a verified non-terminal attempt is being tracked and current observation is available. During retry or paused tracking the shell SHALL label state and stage as last observed.

#### Scenario: Active attempt shows current stage
- **WHEN** current observation shows that an attempt is queued, preparing, rendering, inspecting, or promoting
- **THEN** the Render tab labels the attempt as in progress and shows its current stage and attempt identity

#### Scenario: Successful attempt shows completion
- **WHEN** an attempt is succeeded with a completion time and discovered output
- **THEN** the Render tab shows `Render complete`, completion time, and output location, while any last internal stage is omitted from primary status or labeled as a completed diagnostic step

#### Scenario: Terminal failure shows recovery
- **WHEN** an attempt is failed or interrupted
- **THEN** the Render tab identifies the terminal outcome and recovery guidance without presenting its last stage as active

#### Scenario: Duplicate diagnostic logs remain renderable
- **WHEN** two append-ordered render log entries contain identical timestamps, stages, and messages
- **THEN** both rows render with unique view identities and React reports no duplicate-key error

### Requirement: Local shell serves discovered output artifacts safely
The local backend SHALL serve only renderer-discovered successful output and associated caption identities through project-scoped typed routes, with path containment, current-file validation, supported MIME types, and byte-range delivery for video.

#### Scenario: Stream a discovered MP4
- **WHEN** the selected project has a current discovered MP4 identity and the browser requests all or a valid byte range
- **THEN** the backend resolves the server-owned artifact reference beneath that project, returns video metadata and `200` or `206` bytes with range headers, and does not expose the absolute host path

#### Scenario: Download a discovered artifact
- **WHEN** the operator chooses Download for a discovered video or associated caption
- **THEN** the backend returns the validated artifact bytes with the supported content type and attachment filename

#### Scenario: Reject arbitrary or unsafe artifact access
- **WHEN** a request names an unknown identity, unsupported artifact kind, stale/missing file, traversal candidate, symlink escape, or artifact not associated with the selected discovered output
- **THEN** the backend returns a typed not-found, stale, or unsafe response and serves no bytes

#### Scenario: Client loads media and captions from typed routes
- **WHEN** Outputs renders a discovered video with associated VTT captions
- **THEN** the video and track elements use identity-based backend URLs and can load metadata without accepting a filesystem path from the browser

### Requirement: Representative sample workflow is reachable in the shell
The system SHALL expose the pinned dedicated Path of Exile representative-sample project/profile and its request-through-review workflow in the local shell while reporting real local tool and input prerequisites and leaving the separate full-length Path of Exile project unchanged.

#### Scenario: Start representative sample workflow
- **WHEN** the operator opens the sample project with current inputs and required tools
- **THEN** the UI identifies its 20–30 second scope and scene roles and enables the same package, approval, render, assessment, and review actions used by normal projects

#### Scenario: Sample prerequisite is missing
- **WHEN** a sample input, frozen asset, HyperFrames/browser capability, FFmpeg/FFprobe capability, disk requirement, or accepted baseline is unavailable or changed
- **THEN** the UI shows the specific blocking or review-required state and setup/recovery guidance without claiming the sample passed

### Requirement: Frontend design originates in Open Design

The frontend visual and interaction design SHALL be authored and reviewed in a dedicated Open Design project before production UI implementation, and the implementation SHALL preserve the accepted artifact's design system and representative workflow composition while adapting it to repository behavior and accessibility contracts.

#### Scenario: Representative designs establish the system

- **WHEN** implementation of the redesign begins
- **THEN** Open Design contains retrievable artifacts for the project browser, a representative Script or Storyboard workspace, and the Review & Publish experience across normal, blocked or needs-attention, and completed states

#### Scenario: Narrow-width behavior is designed before implementation

- **WHEN** the Open Design artifact set is reviewed
- **THEN** it demonstrates how workflow navigation, next-action guidance, primary content, and contextual health reflow at a narrow viewport without hiding required actions

#### Scenario: Open Design output is validated before translation

- **WHEN** representative artifacts have been generated
- **THEN** they receive a design critique and browser-preview validation before their tokens, components, and layouts are translated into the React frontend

### Requirement: Workspace guides the current production step

The frontend SHALL use existing dashboard, readiness, recovery, and stage action responses to explain the selected step's purpose, current status, lifecycle-valid recommended action when one exists, prerequisites or blockers, and completion condition without making browser-derived guidance authoritative for mutation validity.

Production guidance and project health SHALL incorporate current assessment, report blockers, review prerequisites and accepted-decision evidence independently from successful technical render status. Assessment, baseline and review controls SHALL remain in Render; Review & Publish SHALL remain the deliverable-consumption surface.

#### Scenario: Actionable stage presents one primary next action

- **WHEN** the selected stage exposes a currently valid recommended or primary operation
- **THEN** the workspace emphasizes that operation, explains why it is next, and retains supporting operations at lower visual priority

#### Scenario: Blocked stage explains prerequisites

- **WHEN** the selected stage has no valid mutation because required configuration, input, approval, or upstream evidence is missing or stale
- **THEN** the workspace identifies the blocker and required resolution instead of presenting an invalid primary action

#### Scenario: Completed stage explains continuation

- **WHEN** the selected stage satisfies its current completion condition
- **THEN** the workspace identifies it as complete and points to the next incomplete or needs-attention step using current backend state

#### Scenario: Guidance never overrides route-backed validity

- **WHEN** frontend presentation guidance and current route-backed action state are evaluated
- **THEN** mutation availability follows the route-backed state and the frontend does not enable an operation solely because a display heuristic recommends it

#### Scenario: Quality-aware next action and attention
- **WHEN** the current technical output is unassessed, actively assessed, quality-blocked, passing but unaccepted, or accepted
- **THEN** guidance respectively recommends assess, track/resume, correct findings, complete human review, or download, and health marks unresolved quality work as needing attention without erasing technical success

#### Scenario: Delivery links to the owning quality controls
- **WHEN** Review & Publish is opened before current quality or human-review gates are satisfied
- **THEN** it explains the unmet gate and provides navigation to the appropriate Render section without relocating controls or implying publish approval

#### Scenario: Unavailable quality evidence is explicit
- **WHEN** a quality subread is unavailable or stale while the technical output remains readable
- **THEN** projection preserves the output and exposes unknown/stale recovery state rather than zero quality attention or assumed completion

### Requirement: Workflow surfaces use a consistent professional hierarchy

The frontend SHALL apply one responsive production-studio visual system and shared stage composition across all seven workflow stages, distinguishing navigation, project context, primary work, status, actionable feedback, recovery, evidence, and optional diagnostics through consistent tokens and components.

#### Scenario: Routine and exceptional information have distinct priority

- **WHEN** a stage contains normal content, a recommended action, warnings, blocking issues, recovery choices, and technical diagnostics
- **THEN** the recommended action and blocking recovery are visually and semantically prominent while raw paths, payloads, logs, and diagnostic metadata remain available in secondary inspector regions

#### Scenario: Partial evidence remains visible

- **WHEN** one stage subread fails while other workflow content or evidence remains readable
- **THEN** the app preserves the readable content, presents concise action-oriented failure guidance, and keeps technical error detail secondary

#### Scenario: Semantic states do not depend on color

- **WHEN** the UI renders stage, approval, render, assessment, recovery, or deliverable status
- **THEN** text or accessible labeling communicates the state and any color or icon treatment is supplementary

#### Scenario: Narrow workspace preserves task priority

- **WHEN** the application is used at a narrow viewport
- **THEN** workflow navigation remains operable, the selected step and recommended action precede secondary project health and diagnostics, controls do not require horizontal page scrolling, and media remains contained within the viewport

### Requirement: Guided frontend behavior has regression coverage

The system SHALL include frontend presentation and workflow tests for the project browser, workflow navigator, stage guidance, semantic status, recovery hierarchy, and responsive structure while retaining existing mutation and route-integration coverage.

#### Scenario: Presentation helpers cover workflow states

- **WHEN** frontend unit tests exercise complete, current, blocked, stale, upcoming, partial-data, and recovery fixtures
- **THEN** the derived navigator status and guidance remain consistent with the supplied typed shell responses

#### Scenario: Workflow tests preserve operator actions

- **WHEN** the redesigned frontend workflow tests run
- **THEN** project selection, stage inspection, source operations, artifact review and approval, narration operations, render packaging, quality review, output consumption, and recovery remain reachable through accessible roles and labels

#### Scenario: Browser validation covers representative widths

- **WHEN** the headed browser workflow runs against the redesigned shell
- **THEN** it verifies the project browser, a mid-pipeline stage, and Review & Publish at desktop and narrow widths without inaccessible navigation, clipped primary actions, or horizontal page overflow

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

### Requirement: Workflow-changing mutations reconcile dashboard state
The frontend SHALL reconcile the complete dashboard projection after a successful mutation that can change workflow progression, while preserving explicit inspection navigation except when the completed action advances the currently recommended stage.

#### Scenario: Successful artifact import advances review
- **WHEN** an operator imports a valid editorial artifact bundle
- **THEN** the app refreshes dashboard and artifact state and selects Research Brief without requiring project reload

#### Scenario: Successful editorial approval advances review
- **WHEN** an operator approves the current recommended Research Brief, Script, or Storyboard stage
- **THEN** the app refreshes the dashboard and selects the newly recommended stage

#### Scenario: Source mutation refreshes progression
- **WHEN** an operator removes or approves sources
- **THEN** the app refreshes source state and the dashboard projection so stale approval and downstream guidance are immediately visible

#### Scenario: Refresh does not steal explicit inspection
- **WHEN** the operator is inspecting a stage other than the current recommended stage and a non-progression refresh completes
- **THEN** the app preserves the explicitly selected stage while updating its badges and guidance

Successful package mutations SHALL acknowledge their own authoritative result without awaiting full-project dashboard projection. Relevant package/render reads and canonical dashboard reconciliation SHALL have explicit independently owned success, failed and superseded outcomes. Pending, failed or obsolete readiness SHALL revoke stale render eligibility while preserving labeled readable evidence. Dashboard reconciliation SHALL retain canonical projection semantics and navigation ownership.

#### Scenario: Slow dashboard does not hide saved package action
- **WHEN** a package mutation succeeds and full-project dashboard reconciliation is delayed
- **THEN** package success and bounded readiness refresh remain visible independently of that dashboard read and a later dashboard response cannot reclaim navigation or replace newer state

#### Scenario: Refresh failure differs from navigation supersession
- **WHEN** a dependent refresh fails or becomes obsolete after navigation
- **THEN** current-context failure shows retryable read guidance while superseded work produces no error against another context; neither is misreported as mutation failure

For inline Script field saves, editorial approvals, and pending source capture, the shell SHALL identify the mutation while it runs and show its confirmed result independently of dashboard and stage reconciliation. It SHALL preserve the submitted draft on rejection. If the operation outcome is unknown, the shell SHALL offer read-only reconciliation before permitting a deliberate repeat of the action. The shell SHALL preserve readable evidence across failed reads and use current request and navigation ownership when applying feedback and refreshed evidence.

#### Scenario: Repeated submission while an action is pending
- **WHEN** an operator begins a covered action and attempts to submit it again before the mutation settles
- **THEN** the shell shows the action name while it runs and issues only one mutation

#### Scenario: Confirmed Script save precedes status reads
- **WHEN** a Script field edit returns a recognized persisted result, including an accepted no-op, and dashboard or stage refresh is still pending
- **THEN** the shell shows that the edit was saved alongside the refresh state

#### Scenario: Editorial approval is acknowledged for the reviewed artifact
- **WHEN** an editorial approval response confirms approval of the submitted artifact version and hash
- **THEN** the shell acknowledges the approved stage before reconciliation completes and keeps the acknowledgment through automatic advancement for that approval
- **AND** if the Storyboard response also contains a generated-image confirmation or attachment issue, the shell reports the issue alongside the saved approval and preserves its recovery guidance

#### Scenario: Capture feedback reflects individual source outcomes
- **WHEN** the pending source capture response returns the completed batch
- **THEN** the shell acknowledges the batch outcome before dashboard or stage refresh, distinguishes empty, successful and issue-bearing results using the returned source outcomes, and keeps per-source recovery guidance for partial or failed entries

#### Scenario: Capture result survives unavailable follow-up state
- **WHEN** pending source capture completes but a subsequent source workflow read is unavailable
- **THEN** the persisted capture result remains available to the shell independently of that read, and the shell shows that status could not be refreshed without describing capture as rejected

#### Scenario: Confirmed result survives dashboard or stage refresh failure
- **WHEN** either read fails after a covered action is confirmed
- **THEN** the shell retains the action acknowledgment and any readable evidence, applies any independently successful read in its current context, and offers **Refresh status** with an indication that the affected evidence may be stale
- **AND** selecting **Refresh status** issues only the necessary reads and updates the evidence if they succeed

#### Scenario: An explicit rejection preserves the submitted Script draft
- **WHEN** a structured domain response confirms that a Script edit was rejected
- **THEN** the shell identifies the failed save, displays the relevant validation or recovery detail, and leaves the submitted draft available for correction

#### Scenario: A lost write response requires reconciliation before resubmission
- **WHEN** the shell cannot confirm whether a covered mutation completed
- **THEN** it shows that the result is unknown, offers **Refresh status**, and prevents repeat submission until current evidence of the intended target can be reviewed
- **AND** refresh checks the intended Script field and value, editorial approval identity, or pending source IDs as applicable, reports the observed state without attributing it to the original action, and preserves uncertainty when necessary evidence remains unavailable

#### Scenario: Late results respect project and tab ownership
- **WHEN** a covered action or its refresh settles after a project switch, explicit tab selection, or a superseding request
- **THEN** stale feedback and evidence cannot replace the current context or move the operator away from their explicit selection, and unresolved recovery remains scoped to its original target

Ordinary dashboard and stage reconciliation after a workflow mutation SHALL bound each observation and retain the established acknowledgment and retry semantics of the action.

#### Scenario: Saved action has a stalled follow-up read

- **WHEN** a covered save or capture completes and its ordinary dashboard or stage refresh reaches the observation deadline
- **THEN** the shell keeps the confirmed outcome and any readable evidence, describes the affected read deadline, and offers the existing read-only status recovery
- **AND** retry checks current evidence without replaying the mutation or moving the operator away from a newer explicit selection

### Requirement: Blocking artifact review flags are actionable in the shell
The local shell SHALL expose stage-relevant artifact review flags and SHALL provide an explicit resolution operation that requires operator notes, delegates to the artifact service, and refreshes artifact version, readiness, approval state, and workflow progression.

#### Scenario: Display unresolved review flag
- **WHEN** an active artifact has an unresolved review flag
- **THEN** its affected review tab displays stable flag identity, kind, message, blocking state, resolution state, and appropriate recovery guidance

#### Scenario: Resolve review flag with notes
- **WHEN** an operator submits non-empty resolution notes for an unresolved flag
- **THEN** the backend delegates the versioned resolution to the artifact service and the refreshed shell shows the flag resolved and the new artifact metadata

#### Scenario: Resolution updates approval eligibility
- **WHEN** the final unresolved blocking review flag is resolved and no other readiness issue remains
- **THEN** refreshed approval controls use the resulting ready state and exact current stage-specific artifact hash

#### Scenario: Source-grounding flag recommends regeneration
- **WHEN** a review flag indicates stale or conflicting source evidence that requires source changes
- **THEN** the shell keeps source update, reapproval, and regeneration guidance visible rather than implying that dismissal alone makes the evidence current

### Requirement: Sources tab supports pre-capture candidate curation
The Sources tab SHALL expose a remove action for every active source row, including healthy pending candidates returned by automated discovery, without requiring that the source first enter an issue state.

#### Scenario: Remove undesired discovered candidate
- **WHEN** an operator reviews an active pending discovered source and chooses Remove source before capture
- **THEN** the frontend calls the existing per-source removal route, disables conflicting controls while pending, and refreshes the source workflow

#### Scenario: Removed row is visibly inactive
- **WHEN** source workflow state contains a removed source record
- **THEN** the Sources tab identifies it as removed and does not offer capture or repeated active-source removal actions for it

#### Scenario: Removing one candidate preserves others
- **WHEN** an operator removes one of several pending candidates
- **THEN** all unrelated candidates and captured sources remain visible and unchanged

### Requirement: Real-service shell progression has regression coverage
The system SHALL verify workflow projection and recovery against default service wiring and persisted project files in addition to fixture-based route and component tests.

#### Scenario: Persisted workflow progresses across restart
- **WHEN** an integration test approves sources, imports a valid bundle, records editorial approvals, and reopens the project
- **THEN** each reopened dashboard resumes at the stage derived from the persisted service evidence

#### Scenario: Pending-source removal survives reload
- **WHEN** an integration test removes a pending discovery candidate and reloads the project before capture
- **THEN** the candidate remains removed, is not captured, and is absent from active readiness

#### Scenario: Review-flag resolution refreshes readiness
- **WHEN** an integration test resolves the final blocking flag with notes through the shell route
- **THEN** the persisted artifact version advances and the shell recomputes approval eligibility and workflow guidance

### Requirement: Quality report presentation preserves actionable evidence
The shell SHALL present a current assessment outcome and report identity/time, a compact check table with status, measured value, unit and effective threshold, and expandable findings grouped by check/cause/severity/recovery without losing individual identified evidence.

#### Scenario: Many repeated caption failures remain inspectable
- **WHEN** a report contains four failed checks, 47 reading-speed findings and 121 safe-area findings
- **THEN** the outcome counts four failed checks, groups repeated causes with affected cue/scene counts, and exposes every finding identity, severity, recovery and individual evidence on expansion

#### Scenario: Passing warnings and unavailable checks remain distinct
- **WHEN** a report passes blocking checks, retains warnings, or includes an unavailable measurement
- **THEN** the UI distinguishes pass, warning and unavailable states, preserves diagnostics and policy/tool context, and never labels unavailable evidence as passed

### Requirement: Quality recovery guidance binds exact production evidence
The production facade and shell SHALL expose typed actionable recovery guidance bound to project, selected task, package, output/attempt, report and policy identities, with affected scenes/cues, measurements, constraints and the subsequent explicit production sequence.

#### Scenario: Generate reviewable package correction brief
- **WHEN** the operator requests correction guidance for current package-related findings and a task matching the assessed package
- **THEN** the backend returns a copyable scoped brief identifying the current video-render-package request and exact evidence plus import, approval, render and reassess steps without mutating package, output or report

#### Scenario: Mixed upstream and package failures have separate recovery
- **WHEN** a current report includes caption-timing and package layout/motion findings
- **THEN** caption recovery navigates to Narration & Subtitles and explains refreshed upstream/request identities, while package recovery preserves supplied approved input bytes and describes scoped successor authoring

#### Scenario: Reject stale or mismatched correction scope
- **WHEN** report/output/package identities change or the selected task does not match the assessed package
- **THEN** guidance returns typed stale or task-mismatch recovery, preserves readable history and does not silently bind the findings to another task

#### Scenario: Unsupported recovery remains honest
- **WHEN** a finding recovery code lacks an implemented automatic operation or requires application audio mastering
- **THEN** the UI gives an actionable manual or mastering explanation without promising that package editing will repair every failure

### Requirement: Representative frame review explains baseline scope
The shell SHALL label representative frames with scene identity, semantic role and readable timestamp, expose exact-output seek/open, show available baseline comparison states, and explain that baseline acceptance records frame review separately from publish acceptance.

#### Scenario: Review an identified frame at its video moment
- **WHEN** a representative frame for the current exact output/report is displayed
- **THEN** its scene, role and timestamp are visible and its seek/open action targets only the displayed output through the typed media route

#### Scenario: Changed baseline remains explicit
- **WHEN** a successor report has changed, missing or added baseline evidence
- **THEN** the UI shows the available comparison states, requires explicit review and submits the exact frame/report hashes without automatically accepting a successor or publication

### Requirement: Storyboard exposes an image attachment and visual intent workflow
The local shell SHALL expose scene-bound Change visual to image, image selection, preview, Fit/Fill, rights/attribution entry, explicit Attach/Replace, persisted assignment state, and reviewed reconciliation through typed domain-backed controls.

#### Scenario: Guided intent change requires review
- **WHEN** an operator saves Change visual to image for an approved graphic scene
- **THEN** the shell explains actual approval/downstream effects including shared-version Research/Script reapproval when stale, exposes storyboard review and reapproval, and enables the file picker only after the new approval is current

#### Scenario: Attach supplied image
- **WHEN** an operator chooses a supported image for a current supplied-image scene, previews fit, enters metadata and confirms attachment
- **THEN** the client sends actual file bytes, the backend uses production intake, and refreshed scene state shows stable assignment identity, preview, framing, warnings and readiness without requiring filesystem edits

#### Scenario: Cancel selection or fail attachment
- **WHEN** the operator cancels before attachment or intake fails
- **THEN** the previous assignment remains visible and a failed attachment does not undo a previously saved editorial edit or claim the new image was attached

#### Scenario: Restart restores actual assignment
- **WHEN** services restart and the operator reopens the project
- **THEN** scene state is reconstructed from persisted registry, ledger and verified bytes, including framing and warnings

#### Scenario: Obsolete response cannot change another scene
- **WHEN** project or scene selection changes while an upload, preview or state request is pending
- **THEN** its late response cannot overwrite the newly selected context or clear another action's busy state

#### Scenario: Review stale assignments
- **WHEN** storyboard reapproval leaves a stale ledger
- **THEN** the shell presents reviewed carry-forward/reset choices and does not offer image attachment as a way to silently rebind all prior scenes

### Requirement: Default backend provides safe typed image routes
The default local backend SHALL construct real image-intake dependencies and provide bounded multipart upload, scene visual-state, framing update, explicit reconciliation and registered-image preview operations. Routes SHALL delegate authority and mutations to domain services and return typed subject-specific validation, conflict, unavailable and recovery outcomes without exposing local absolute paths.

#### Scenario: Default startup reaches production intake
- **WHEN** a real fixture image is posted through the default-startup route for a current approved scene
- **THEN** its actual bytes reach the production store and coordinated repository without test-only injection

#### Scenario: Serve registered image preview
- **WHEN** a registered image ID belongs to the requested project and its current contained bytes match registered identity
- **THEN** preview returns the inspected image MIME with nosniff and the same orientation/framing semantics as package composition

#### Scenario: Reject arbitrary preview path
- **WHEN** a request identifies another project's asset, supplies a raw path, or references missing, altered or unsafe bytes
- **THEN** preview returns typed recovery without reading an arbitrary local file or silently serving changed content

#### Scenario: Intake unavailable is honest
- **WHEN** an explicitly constructed backend lacks image dependencies or valid local decoder/storage capability
- **THEN** image operations return actionable unavailable state while other project resources remain inspectable

### Requirement: Image mutations reconcile package and workflow guidance
The shell SHALL refresh authoritative visual, approval and dashboard state after successful image or intent mutations, preserve explicit stage inspection, and explain stale package/request recovery without running external authoring automatically.

#### Scenario: Replacement requires a successor package
- **WHEN** an image or its framing changes after package request creation or package approval
- **THEN** the shell preserves prior task/package/output evidence and directs a fresh request, external authoring, import, review and approval before rendering current inputs

#### Scenario: Resolve media blocker before external graphics request
- **WHEN** an unresolved supplied-image requirement blocks request preparation
- **THEN** Render identifies the scene and links to its Storyboard image controls, and successful attachment refreshes preparation without inventing fulfilled graphics or narration readiness

#### Scenario: Scope remains image only
- **WHEN** an operator selects video or looks for footage audio controls
- **THEN** the image workflow rejects video with supported-image guidance and exposes no working video playback or audio insertion claim

### Requirement: Existing timeline action generates paced production successors
The system SHALL wire the existing generate-timeline route and command to the production pacing orchestration with the shared runtime policy. The shell SHALL show success only after derived audio, production captions and timeline activate consistently, refresh workflow guidance and direct the operator to successor package preparation. A valid source-bound omitted pause SHALL remain eligible for this progression. Blocking pacing failures SHALL expose affected identities and actionable recovery through existing narration presentation and survive reload.

#### Scenario: Generate with defaults through normal startup
- **WHEN** the operator invokes Generate timeline with current approved editorial inputs, source WAVs, alignment and source captions and the scene pauses are verified
- **THEN** the default backend produces the one-second-target scene-pause successor without invoking TTS and returns the refreshed stage with package preparation as the next action

#### Scenario: Failure remains visible after reload
- **WHEN** a hard prerequisite or coordinated successor activation fails, including invalid scene ownership or caption allocation
- **THEN** the action and refreshed stage show the affected identities and actionable recovery, remain incomplete and preserve the same actionable state on reload

#### Scenario: Pause-only command tuning
- **WHEN** a scriptable caller supplies a valid explicit pacing override
- **THEN** it reaches the same orchestration and returns effective policy, successor identities and readiness without requiring project-layout knowledge or claiming the overridden policy is current under a different runtime default

#### Scenario: Omission still yields package preparation
- **WHEN** normal timeline generation omits a pause at a source-valid boundary and activates a coherent successor
- **THEN** the refreshed stage reports the omission separately from hard blockers and recommends successor package preparation

### Requirement: Acoustic refinement uses the existing production recovery workflow
The system SHALL lazily resolve the independent speech-edge provider through
normal backend startup and existing timeline operations when strict aligned-gap
verification requires refinement. Missing or invalid local model/runtime assets,
unsafe evidence and storage failures SHALL have actionable existing-stage recovery
and SHALL NOT silently fall back to unverified cuts or source regeneration. The default runtime SHALL expose read/confirm/revoke boundary review through the timeline service, typed command, HTTP routes/client and mounted Narration UI with source-bound bounded audio preview and no arbitrary filesystem access. Numeric pronunciation preparation SHALL use the shared speech service and return typed actual-expression/segment recovery distinct from runtime setup, semantic mismatch and evaluated unsafe cuts. The existing Narration workflow SHALL expose pronunciation review without requiring script rewrites for supported digit-only numbers. Typed recovery and choice freshness SHALL survive normal startup, command/HTTP/client, persistence, stage/next-action, package/render readiness and reload. Saved review authority SHALL integrate with existing worker-safe read-only inspection without inference, implicit recovery or review writes; renderer/worker/workflow readiness SHALL use the shared default 30-minute inspection budget and retain the five-second discovery cap, cancellation/admission cleanup, two fresh validation passes/final barriers and independent launch checks. These read limits SHALL NOT implicitly shorten explicit acoustic-generation, preview, render or output-inspection execution policies.

#### Scenario: Refinement needs an unavailable local model
- **WHEN** current inputs require acoustic refinement but the pinned model/runtime is unavailable or fails identity validation
- **THEN** Generate timeline returns tool-specific setup and regeneration guidance, preserves prior successful state and exposes the same blocker after reload without a runtime download

#### Scenario: Cached edge evidence survives backend restart
- **WHEN** backend restart retains verified source-bound acoustic evidence and only the configured pause changes
- **THEN** existing route and command reuse that evidence, stale the old policy-bound successor and produce a new successor without invoking TTS or alignment

#### Scenario: Reach a reviewable transition
- **WHEN** a current automatic attempt cannot establish boundary support but yields a reviewable eligible candidate
- **THEN** the Narration tab offers the short bounded audio preview, observed/approved words and native candidate interval, original and proposed-pause playback, an explicit confirmation of the marked point with a note, and continue-without-added-pause; missing model endpoint/anchor proof alone SHALL NOT make the listening control unreachable when retained guards pass

#### Scenario: Preview access is contained
- **WHEN** a caller requests audio review for an unknown boundary, arbitrary path/range or obsolete binding
- **THEN** the route rejects the request without exposing unrelated media or presenting stale audio as current

#### Scenario: Confirm and reload reviewed evidence
- **WHEN** the operator explicitly confirms a current eligible candidate and later reloads the project
- **THEN** the decision retains explicit human speech-edge judgment, policy, exact source/preview binding and revision, remains available to explicit timeline generation and is not presented as automatic acoustic certainty

#### Scenario: Late confirmation or revocation
- **WHEN** sources change during confirmation, the caller submits an old revision, or an earlier project request completes after navigation
- **THEN** the server rejects stale writes and the UI preserves the newer project's state; explicit revocation withdraws current authority while retaining history

#### Scenario: Review controls remain accessible
- **WHEN** the operator uses keyboard navigation or a narrow viewport
- **THEN** clip playback, candidate selection, confirmation note and revoke controls remain reachable and distinguish draft selection from saved review

#### Scenario: Runtime setup is reproducible
- **WHEN** a fresh environment lacks the pinned acoustic model or runtime packages
- **THEN** the blocked stage provides documented explicit setup/verification steps and retries through the existing timeline action after setup, without implying one workstation’s installed cache completes application setup


#### Scenario: Save acknowledgment is independent of readiness refresh
- **WHEN** a source-bound boundary confirmation or revocation succeeds but its authoritative refresh is pending, unavailable or superseded
- **THEN** the UI retains the exact saved project/boundary/source/revision outcome and inspectable evidence, offers read-only retry where appropriate, and cannot grant current timeline/render eligibility from save success or a late response alone

#### Scenario: Preserve one inspection per render refresh
- **WHEN** the operator opens or refreshes Render/Outputs after boundary review
- **THEN** combined workflow/render resources use one inspection, recommendation adoption does not refetch it, and package post-save refresh retains its narrow read and independently owned dashboard reconciliation


#### Scenario: Finish without mandatory boundary review
- **WHEN** generation cannot establish a safe added pause and no current listening confirmation exists, but all omission prerequisites pass
- **THEN** the normal route/command/UI can report a successful coherent successor with exact omitted boundaries/reasons and package preparation as next action; listening remains optional, and previous hard-error recovery remains available

#### Scenario: Original and proposed audio inform confirmation
- **WHEN** an eligible uncertain boundary is opened for review
- **THEN** the operator can hear original and proposed-pause playback for the marked server-selected point, see model uncertainty and the requested versus added silence, explicitly confirm with a note or skip/decline without granting cut authority

#### Scenario: Missing runtime is not an omitted-pause success
- **WHEN** required pinned runtime, valid source/current timing, storage or semantic ownership is unavailable
- **THEN** existing actionable setup/source recovery remains blocking and the stage cannot claim the video is ready merely because pause omission exists

#### Scenario: Optional review can improve a generated video
- **WHEN** a current successor contains an omitted pause and the operator later confirms an eligible proposed point
- **THEN** the UI acknowledges the exact saved review, requests explicit regeneration and a current successor package as appropriate, and preserves the old output/package bytes without enabling rendering from save success alone

### Requirement: Numeric speech operations are reachable through the normal application
The system SHALL construct/inject the shared speech service at default startup and expose read/set/revoke pronunciation operations plus bounded existing-audio preview through public commands and typed HTTP/client contracts. Mutations SHALL require expected revision, exact expression/source binding and validated new-synthesis or existing-audio mode. Normal startup, existing public commands and typed HTTP/client operations SHALL support both rejected-phrase decision variants and return updated availability and recovery. Default startup, public commands and typed HTTP/client operations SHALL also expose grouped new-synthesis review and a revision-checked atomic save for multiple reviewed occurrences. Successful saves SHALL return authoritative updated review state independently of the follow-up workflow read. Missing dependencies and stale requests SHALL return actionable typed results without pretending to save. Preview SHALL accept server-owned expression identity/binding rather than arbitrary paths/times.

#### Scenario: End-to-end pronunciation operation
- **WHEN** an operator reads, saves or revokes a reading through the Narration UI or a scriptable caller
- **THEN** the real service validates/persists it, refreshed stage/workflow state reflects actual prerequisites and restart returns consistent decision history/readiness

#### Scenario: Preview rejects source escape or stale audio
- **WHEN** preview input targets unknown expression ownership, stale binding, changed audio or out-of-bounds support
- **THEN** normal HTTP returns bounded typed recovery without exposing arbitrary project files or allowing blind confirmation

#### Scenario: Saved review updates the next action before any audio exists
- **WHEN** an operator saves the last current eligible pronunciation decision through the Narration panel with no active audio
- **THEN** the stage refresh shows **Generate narration** and saving invokes neither synthesis nor recognition

#### Scenario: Another occurrence remains unresolved
- **WHEN** an operator saves a decision but another requested occurrence still blocks generation
- **THEN** the stage points to the remaining pronunciation review

### Requirement: Narration provides numeric spoken previews and pronunciation recovery
The system SHALL display numeric source text alongside selected spoken wording and selection reason, allow supported alternatives/validated custom text, distinguish draft/saved/stale/revoked decisions and provide save/revoke actions with correct next-step guidance. New-synthesis unresolved semantics SHALL be reachable before audio generation. Existing-audio choices SHALL require contained preview/listening confirmation. Supported numeric recovery SHALL preserve script/caption display and existing recordings; eligible rejected ranges SHALL expose **Use wording as written** and **Set spoken wording**, even with zero available interpretations. The UI SHALL show the original phrase in context, the exact text to be spoken, saved or stale state, and the next explicit action. Semantic errors and ineligible unsupported content SHALL retain ordinary edit/regenerate recovery. Keyboard, narrow layout and stale project/action guards SHALL cover these controls.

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

#### Scenario: Resolve an eligible highlighted phrase directly
- **WHEN** a current rejected occurrence has no selectable interpretation
- **THEN** the Narration panel offers both actions without requiring an interpretation selection, previews the intended provider text, supports save and revoke, and keeps script and caption display wording visible

#### Scenario: Report a measured mismatch after recovery
- **WHEN** recognition later conflicts with the expected spoken wording or lacks reliable measured support
- **THEN** the workflow identifies the affected phrase, shows approved, expected and available observed text, and offers the current bounded original audio when supported
- **AND** it reports the specific recognition or timing failure and directs timing, audio or editorial recovery as appropriate

#### Scenario: Review and save the rejected phrases in one visit
- **WHEN** Narration presents two or more eligible rejected phrases
- **THEN** the operator can open each phrase in context, accept a validated grouping suggestion or adjust its boundaries, preview the wording and save the confirmed set in Narration
- **AND** no editorial approval is required between items, saved status survives reload, and existing current Research Brief, Script and Storyboard approvals stay current

#### Scenario: Finish reviews before one necessary approval pass
- **WHEN** a project contains both recoverable pronunciation items and phrases requiring actual editorial wording edits
- **THEN** Narration exposes all recoverable items, links the others to existing editorial editing, and keeps review and save available while the updated active script waits for approval
- **AND** the operator can finish the required edits and reviews without intermediate approvals, approve each actually affected editorial stage once for the resulting version, and return to Narration with unaffected prior and newly saved decisions still resolved

#### Scenario: Report a saved batch when workflow refresh is unavailable
- **WHEN** the batch commits but the follow-up workflow read fails or times out
- **THEN** the panel acknowledges the save, preserves unsubmitted drafts, and provides read-only recovery of current readiness without replaying the mutation

### Requirement: Typed manifest discovery is reachable from initial browser loading
The default backend SHALL expose `GET /api/projects/discovery` backed by workspace manifest discovery, returning a distinct typed discovery DTO with project identity, title/update metadata, pending workflow state and guided discovery issues. The typed API client and initial frontend load SHALL use it. Existing `GET /api/projects` SHALL retain its authoritative summary contract. Discovery SHALL NOT invoke narration, timeline, render or other domain readiness/projection services.

#### Scenario: Discovery reaches the browser through normal startup
- **WHEN** the frontend starts against the default backend with workspace manifests and a workflow service that would remain pending
- **THEN** the discovery route/client supplies cards without calling that service or waiting for full projection

#### Scenario: Invalid manifest retains guided recovery
- **WHEN** discovery encounters invalid project metadata or non-project folders
- **THEN** it preserves workspace guided recovery for invalid projects and excludes non-project folders without presenting either as validated workflow state

### Requirement: Editorial review imports and previews generated scene images

The default local shell SHALL expose a typed project-local generated-result import action and scene-bound pending previews from the editorial workflow. Storyboard review SHALL let the operator confirm included candidates with approval or exclude individual candidates. Image processing and recovery SHALL remain visible independently of editorial approval.

#### Scenario: Import without selecting files
- **WHEN** the operator selects Import generated results for the current project
- **THEN** the default backend uses the documented project-local handoff and the UI presents the import result without requiring pasted JSON, folder selection or individual uploads

#### Scenario: Review the proposed image
- **WHEN** a current result contains a candidate image for a scene
- **THEN** the operator can preview the image and its framing, see whether it is AI-generated or archival, and include or exclude it before confirming in storyboard review
- **AND** an archival candidate displays its linked credit, rights status and any supplied rights notes before confirmation

#### Scenario: Review a carried-forward image on the current storyboard
- **WHEN** a result remains eligible after an editorial edit or review-flag resolution
- **THEN** the shell presents the staged image for the current editorial version and requires current confirmation before using it to fill an unresolved assignment

#### Scenario: Show approval and attachment separately
- **WHEN** approval succeeds but candidates await reconciliation, are still being processed or need retry
- **THEN** the workspace shows the saved approval and current image outcomes, routes the operator to the relevant recovery, and only claims image readiness for verified current assignments

#### Scenario: Refresh workflow after attachment
- **WHEN** attachment succeeds
- **THEN** the shell refreshes current scene image and workflow evidence and normal render preparation consumes the assignment

#### Scenario: Continue an existing manual workflow
- **WHEN** the operator imports pasted editorial JSON or uses manual image attachment, replacement or framing
- **THEN** those existing controls work under their existing authority, and late responses from another project or result do not change the current context

### Requirement: The project shell tracks a known render attempt across workflow tabs

The shell SHALL own one active observation for a known render attempt in the selected project and bind observations to project and attempt identity. It SHALL use a typed current-attempt read with an abortable deadline, finite automatic retries with backoff and an explicit paused state. The Render row SHALL distinguish attempt status from a workflow recommendation and provide accessible tracking feedback across workflow tabs.

#### Scenario: An active attempt survives tab navigation

- **WHEN** an authoritative Start result or Render read identifies a queued or executing attempt and the operator switches to another tab in the same project
- **THEN** the shell continues the same bounded observation and the navigator identifies the active attempt independently of the recommended step
- **AND** a recommended Render step without observed active work does not claim that an encoder is running

#### Scenario: Rejected and stalled reads preserve the last successful observation

- **WHEN** the current-attempt read rejects, expires, or returns unavailable or invalid evidence
- **THEN** the shell shows the last observed status and check time with tracking recovery feedback, retries under a finite policy and pauses when that policy is exhausted
- **AND** a stalled read is aborted at its deadline and a late result cannot overwrite more recent evidence

#### Scenario: Resume observes the same attempt

- **WHEN** the operator chooses Resume render tracking after automatic retries are exhausted
- **THEN** the shell starts a fresh read-only observation cycle for that attempt and can show its eventual successful, failed or interrupted result
- **AND** it does not send a Start request or enable Start based on missing or stale attempt or package authority

#### Scenario: Obsolete evidence cannot update the selected project or the wrong attempt

- **WHEN** the operator switches projects, exits to the browser or a newer current attempt supersedes the tracked attempt
- **THEN** timers and in-flight reads for the superseded observer are canceled and late results cannot alter the current tracker, view, or launch eligibility
- **AND** a different attempt's result is never published as the terminal result of the formerly tracked attempt

### Requirement: A terminal render observation reconciles workflow and visible evidence separately

On an authoritative terminal observation, the shell SHALL stop progress polling for that attempt, publish its terminal status and reconcile the canonical dashboard and relevant visible Render or Review & Publish resources with independently owned read outcomes. It SHALL preserve explicit stage navigation and any still-discoverable selected historical output. Reconciliation SHALL preserve the existing package and exact-output quality authority checks.

#### Scenario: Review & Publish updates when the render succeeds

- **WHEN** a render finishes while the operator is on Review & Publish
- **THEN** the dashboard and visible output evidence refresh without navigation, and a discovered output becomes available in the view
- **AND** an explicitly selected historical output remains selected while it remains discoverable

#### Scenario: A terminal render and a failed follow-up read are distinct

- **WHEN** a render reaches a terminal status and a follow-up dashboard, readiness or output read fails or stalls
- **THEN** the verified terminal status and readable previous evidence remain visible, successful independent reads can update their resources, and failed resources offer a read-only retry
- **AND** a failed or interrupted render preserves previous successful outputs and receives no newly inferred output or publication approval

#### Scenario: A late refresh preserves newer navigation and evidence

- **WHEN** the operator changes tabs, projects, package tasks or output selection while terminal reconciliation is pending, or a newer refresh supersedes a read
- **THEN** the obsolete response cannot replace unrelated evidence, restore an old selection, or take control of navigation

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

### Requirement: Ordinary read failures preserve their source

The shell API client SHALL preserve HTTP status on non-success responses regardless of whether the response body decodes as JSON, and SHALL retain structured error details when available. The shell SHALL distinguish its own deadline, HTTP and network failures, invalid responses, typed backend inspection outcomes, and domain prerequisites. Scope cancellation SHALL suppress obsolete feedback.

#### Scenario: A gateway returns a non-JSON 504

- **WHEN** an ordinary workflow read receives an HTTP 504 with a non-JSON body
- **THEN** the shell reports the gateway timeout with HTTP 504 and offers a read-only retry without showing the body as a JSON parsing error or a browser deadline

#### Scenario: A structured inspection result has readable siblings

- **WHEN** a response reports a backend inspection timeout or busy check alongside otherwise readable workflow resources
- **THEN** the shell shows the affected check and its recovery guidance and preserves the readable resources

#### Scenario: The backend reports an unmet prerequisite

- **WHEN** the requested stage returns structured blocked workflow guidance
- **THEN** the shell displays the prerequisite and its supported recovery as stage content

#### Scenario: Network failure and invalid success have distinct feedback

- **WHEN** a read fails before receiving an HTTP response or receives an invalid successful response
- **THEN** the shell distinguishes the connection failure from the invalid response and restores a read-only retry

### Requirement: Narration explains recovery for long-section caption blockers

The Narration stage SHALL route long-section caption recovery through its existing timing, cached refresh and review actions. If the system cannot safely partition a section, the blocker SHALL identify the affected segment, provide a bounded excerpt or support interval when available, and explain the cause and available recovery. The stage SHALL distinguish this failure from missing or stale alignment and SHALL avoid asking the operator to split a segment through an unavailable control.

#### Scenario: Refresh a long section with current verified alignment

- **WHEN** verified audio and current alignment are available for a long section
- **THEN** the operator can use **Refresh captions from existing alignment** in the regular Narration workflow and inspect the resulting publication state or a localized blocker

#### Scenario: Report a partition failure without presenting the whole section

- **WHEN** a long section lacks a verifiable boundary or exceeds the bounded window work allowance
- **THEN** Narration presents a concise localized blocker and does not offer a wording confirmation solely for the partition failure
- **AND** a genuine reviewable wording conflict retains its listening preview and existing confirmation and refresh behavior
