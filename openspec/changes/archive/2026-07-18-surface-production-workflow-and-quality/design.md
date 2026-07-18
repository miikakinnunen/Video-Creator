## Context

Issues 1–13 established current approved editorial/media identities, an immutable `video-render-package.v1` lifecycle, a production HyperFrames runtime, durable render attempts, FFprobe-backed technical integrity, and partial-state-safe Render/Outputs UI. The remaining product seam is deliberately split: Codex authors a frozen package from a canonical handoff request, while the application must let an operator request, import, inspect, approve, render, assess, and review that exact package without implying that the application launches or supervises Codex.

Today a successful attempt proves only that the MP4 is readable, has audio and video, and matches expected duration. That is necessary but insufficient evidence for review or publication. The new quality layer must consume immutable technical-render evidence without weakening renderer promotion, preserve every prior report/decision, make stale evidence obvious, and remain deterministic in normal tests. The representative Path of Exile sample is an opt-in real-runtime acceptance fixture, not a checked-in golden MP4 whose binary output is assumed identical across platforms.

## Goals / Non-Goals

**Goals:**

- Provide one operator read model and mutations for render-package request, external invocation guidance, status, import/rerun recovery, preview, approval, render, quality assessment, and publish review.
- Separate renderer technical integrity, automated review-candidate qualification, and explicit human publish-candidate approval.
- Bind versioned quality policy, findings, representative frames, attribution, inputs, tools, and human decisions to exact hashes.
- Make the 20–30 second Path of Exile sample repeatable from both a root command and the frontend while reusing production boundaries.
- Preserve partial state and prior valid output/report evidence across failures and backend restarts.

**Non-Goals:**

- Launching Codex/Claude or embedding an agent runtime in the backend.
- Re-authoring creative composition, replacing HyperFrames, or mutating an approved package during quality assessment.
- Promising legal clearance from rights metadata or automatically judging subjective editorial merit.
- Requiring music or SFX, perceptual ML models, cloud analyzers, browser screenshot services, or pixel-identical cross-platform MP4 output.
- Replacing full-length project rendering with the representative sample.

## Decisions

### 1. Add an aggregate production workflow facade without collapsing domain ownership

The backend will compose existing `AgentSkillHandoffService`, `RenderPackageService`, `ApprovalWorkflowService`, `StoryboardRendererService`, and the new quality service behind a shell-level `ProductionWorkflowService`. Its aggregate read returns independent package-handoff, package-readiness/preview, package-approval, technical-render, quality-report, and publish-review resources using the existing available/blocked/empty/unavailable pattern. Mutations remain explicit routes and delegate to their owning domain service.

Request creation returns stable task identity, request path/declared inputs, expected manifest output, target `video-render-package` skill, and a copyable invocation instruction. The app never executes that instruction. Import delegates to the existing atomic handoff/package import path; failed imports retain prior active package/report evidence and expose exact rerun instructions. Approval delegates using the current package version and deterministic hash shown in the same refreshed model.

The aggregate also owns preparation of the canonical request before task creation. A backend request builder derives the exact `production-timeline` artifact declaration and fixed `video-render-package.v1` outputs from the current validated project manifest, exposing that request as an independent available/blocked/unavailable resource. React may display and submit the returned request unchanged, but must not reconstruct artifact paths, schema IDs, or project-artifact declarations. A missing or noncanonical current production timeline blocks request creation without hiding other readable workflow resources.

This facade avoids duplicating validation rules in React or route handlers. A single all-or-nothing endpoint was rejected because agent absence, package state, old technical outputs, and quality evidence must remain independently readable.

### 2. Treat quality as a downstream immutable assessment, not another render-attempt stage

A new `quality/` module will expose layout-free contracts, `PublishCandidateQualityService`, an injected `QualityEvidenceRepository`, and analyzer boundaries. Assessment accepts a successful technical output identity plus its attempt/package evidence, revalidates current bytes and upstream/package currency, creates a durable assessment ID, runs policy checks, extracts frames, then atomically publishes a versioned `publish-candidate-quality-report.v1` record.

Reports live in project-local version directories under the quality artifact area with an active pointer written last. They contain output byte identity, render attempt, package/version/hash, upstream identities, policy ID and thresholds, analyzer/tool versions, individual measurements/findings, representative-frame identities, asset attribution/rights warnings, creation time, and deterministic report hash. Failed or interrupted assessment preserves diagnostic evidence and the previous current report. A report becomes stale rather than rewritten when output, package, policy, attribution, or upstream identity changes.

Folding checks into render promotion was rejected: technical output must remain recoverable even when editorial/perceptual checks fail, and policy changes must be re-runnable without encoding again.

### 3. Use a code-owned, versioned v1 policy and existing local media tools

`publish-candidate-quality-policy.v1` will declare expected duration/resolution/FPS from the approved package and canonical timeline, plus explicit thresholds for black/frozen spans, caption safe area and reading speed, integrated loudness, true peak, and required traceability. Production adapters use repository-pinned/local FFmpeg and FFprobe capabilities already validated by render preflight: probe metadata, `blackdetect`, `freezedetect`, `ebur128`/loudness analysis, and deterministic frame extraction. The render-package contract gains a backward-compatible structured `qualityReview` declaration for caption placement regions, review timestamps, scene/visual-requirement roles, and expected evidence members. Caption layout checks consume that declaration plus timeline cues; legacy packages remain valid for technical rendering but assessment blocks with package-regeneration guidance rather than guessing a pass.

The frozen v1 caption safe area uses normalized 5% insets on every frame edge (`top`, `right`, `bottom`, and `left` = `0.05`). A declared caption region passes only when its complete bounds fit inside those insets. The effective insets are stored with the policy in every report; changing them requires a new policy version.

Policy defaults and every effective threshold are stored in the report. Changing thresholds creates a new policy version and makes prior assessment non-current; there are no new environment variables or credentials. Tests inject deterministic analyzer results. Missing filter support or tool invocation returns actionable typed failure and never upgrades candidate status.

This favors reproducibility and clean-machine diagnostics over a new media-analysis library. Automatic speech-intelligibility scoring was rejected for v1 because it would add model/dependency variability; the human checklist owns intelligibility while loudness, peak, timing, and caption measurements provide objective evidence.

### 4. Candidate classification is monotonic and hash-bound

The system uses three terms with distinct evidence:

- `technical-render`: the renderer promoted a readable MP4 with required streams and duration tolerance.
- `review-candidate`: a current quality report for that exact output passes every blocking automated check; warnings remain visible.
- `publish-candidate`: a human reviewer accepts a current review candidate, confirms narration intelligibility, caption readability, visual intention, representative frames, attribution, and warning disposition, and the decision binds output and report hashes.

A failed check never deletes the technical render. A new output, changed package/upstream identity, new policy, changed attribution, or superseding assessment makes the review/publish state stale. Rights uncertainty remains warning evidence and requires an explicit reviewer disposition; the product does not state that the asset is legally cleared. Publish rejection or request-changes is preserved as an auditable decision and routes recovery to package regeneration or another exact-package render/assessment as appropriate.

### 5. Representative frames are deterministic evidence with explicit baseline updates

For each declared sample scene, the assessment extracts a frame at a stable timeline-relative review timestamp (normally the midpoint outside transitions). The report records timestamp, scene/visual-requirement identity, PNG byte hash, dimensions, and role. A baseline manifest stores expected semantic scene roles and accepted frame hashes. Comparison reports added/missing/changed frames; updating a baseline is an explicit human action that records the prior and successor identity and cannot occur as a side effect of running tests.

Exact pixels can vary with browser/font/tool versions, so v1 treats hash change as review-required rather than intrinsically failed while still blocking missing, unreadable, black, or incorrectly sized frames. This gives useful regression evidence without fragile cross-machine assertions.

### 6. The sample is a pinned production-path fixture, not a parallel demo renderer

The workspace will gain a dedicated Path of Exile representative-sample project with a deliberately short approved package/sample profile whose canonical duration is 20–30 seconds and whose 2–3 scenes cover kinetic typography, a generated diagram/timeline, and approved frozen media with attribution. The dedicated project preserves the existing full-length Path of Exile project's 208.96-second canonical production timeline and avoids weakening the renderer invariant that one package clock equals its project's current production-timeline clock. A root command invokes the same request/import/approval/render/assessment services as the shell, selecting the dedicated sample profile; the frontend exposes the same sequence and progress/evidence states.

The real render remains opt-in because it needs HyperFrames browser support, FFmpeg/FFprobe, fonts, and local disk. Deterministic contract tests validate the sample manifest and analyzer/report lifecycle on every run; the opt-in gate proves a real MP4 and review evidence. Generated MP4s and extracted frames remain project artifacts rather than committed test outputs.

### 7. Preserve safe diagnostics and partial availability in the UI

The Render tab will guide Package request → External authoring → Import/recover → Preview → Approve → Render → Assess → Review. Preview uses only manifest-owned preview members and structured package/input/attribution summaries. The Outputs view labels all discovered files by their strongest current classification and shows stale/failed assessments alongside the last technical output. Raw tool logs remain expandable diagnostics; primary messages are typed and actionable.

Buttons derive enablement from the aggregate model and submit the exact displayed IDs/hashes to prevent approving or reviewing a replacement that arrived between read and mutation. Server mutations revalidate those identities and return a conflict/reload response on mismatch.

## Risks / Trade-offs

- **[FFmpeg filter output differs across supported tool versions]** → Record exact versions and measurements, keep the policy versioned, test parsers with captured fixtures, and classify unsupported filters as actionable assessment failure.
- **[Caption safe-area cannot be proven from arbitrary composition code]** → Require package-authored structured caption layout/review evidence; block with `unverifiable-caption-layout` instead of inferring from screenshots.
- **[Visual regression hashes are platform-sensitive]** → Use hashes as change detectors requiring review, not universal pass/fail truth, and retain explicit baseline lineage and thumbnails.
- **[The aggregate workflow facade becomes a second domain model]** → Keep it read-only orchestration plus thin mutation delegation; package, approval, renderer, and quality invariants remain in their owning services.
- **[Human publish approval can become a rubber stamp]** → Require named checklist decisions, warning dispositions, reviewer/timestamp, and exact report/output hashes; preserve rejection and stale history.
- **[The sample project drifts or contains rights-sensitive media]** → Pin all inputs by hash, use already frozen traceable media, fail sample readiness on missing attribution, and never treat the report as a legal determination.
- **[Real sample rendering is slow or unavailable in CI]** → Keep it opt-in with one documented command while mandatory tests exercise the same public boundaries with deterministic analyzers.

## Migration Plan

1. Add quality contracts, persistence, analyzers, policy, and public command behind no existing workflow mutation.
2. Extend technical output discovery with stable classification/assessment input identity while treating all historical successful outputs as `technical-render` and `not-assessed`.
3. Compose the production workflow and quality services in default startup, then add typed routes/client DTOs and partial-state tests.
4. Add the React workflow and exact-identity approval/review controls; existing Start render remains usable for already approved packages.
5. Materialize and validate the sample package/profile, document prerequisites and baseline updates, then run the opt-in real sample gate.

Rollback removes the new shell routes/controls and quality service registration without deleting immutable quality history or existing technical outputs. Existing render-package commands, approval records, renderer attempts, and technical output discovery remain compatible.

## Open Questions

No blocking product decisions remain for proposal time. Exact numeric v1 quality thresholds and sample review timestamps will be frozen in implementation fixtures before analyzers are implemented, recorded in every report, and changed only through an explicit policy-version update.
