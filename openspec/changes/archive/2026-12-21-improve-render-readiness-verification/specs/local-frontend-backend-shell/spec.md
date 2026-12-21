## MODIFIED Requirements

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
