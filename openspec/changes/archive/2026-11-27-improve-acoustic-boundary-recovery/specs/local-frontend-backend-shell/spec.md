## MODIFIED Requirements

### Requirement: Narration stage exposes one current workflow read model
The system SHALL expose and render one narration-stage read model containing segment audio validity, measured duration, timing quality and cue count, active exports, invalidations, warnings, readiness, last successful action, effective scene pacing policy and its current/stale/blocked state, a machine-readable recommended next action, typed source-bound references for optional transition review, and omitted-pause outcomes. The stage SHALL load boundary candidates and saved decisions through the dedicated review operation when the user opens a transition. Current coherent omitted-pause successors SHALL remain eligible for package/render progression; the stage SHALL distinguish optional pacing improvement from hard prerequisites. Blocking failures and non-blocking caption-correction warnings SHALL have distinct presentation; identical diagnostic identities SHALL appear once without hiding distinct words or timestamps. Existing stale-script narration regeneration, timing-generation recovery and optional versus required numeric pronunciation presentation SHALL remain available; boundary review SHALL NOT replace those recovery actions or require confirmation of resolved words.

#### Scenario: Read current narration workflow
- **WHEN** the Narration/Subtitles tab loads or refreshes after an action
- **THEN** the backend returns the complete current stage model and the frontend renders mutually consistent segment, timing, export, and readiness state

#### Scenario: Display legacy recovery
- **WHEN** the stage model contains metadata-only legacy narration
- **THEN** the frontend identifies it as non-renderable and presents the production regeneration action instead of showing the stage complete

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
and SHALL NOT silently fall back to unverified cuts or source regeneration. The default runtime SHALL expose read/confirm/revoke boundary review through the timeline service, typed command, HTTP routes/client and mounted Narration UI with source-bound bounded audio preview and no arbitrary filesystem access. Numeric pronunciation preparation SHALL use the shared speech service and return typed actual-expression/segment recovery distinct from runtime setup, semantic mismatch and evaluated unsafe cuts. The existing Narration workflow SHALL expose pronunciation review without requiring script rewrites for supported digit-only numbers. Typed recovery and choice freshness SHALL survive normal startup, command/HTTP/client, persistence, stage/next-action, package/render readiness and reload. Saved review authority SHALL integrate with existing worker-safe read-only inspection without inference, implicit recovery or review writes; renderer/worker/workflow readiness SHALL retain the 60-second inspection budget, five-second discovery cap, cancellation/admission cleanup, two fresh validation passes/final barriers and independent launch checks. These read limits SHALL NOT implicitly shorten explicit acoustic-generation, preview, render or output-inspection execution policies.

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
