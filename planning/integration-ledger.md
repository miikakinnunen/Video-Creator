# Integration Ledger

Tracks cross-change runtime wiring, external dependencies, configuration,
adapters, and reachability obligations. OpenSpec changes should link their
local integration closure ledgers to relevant records here.

## Record Index

| ID | Status | Title | Needed by | Location |
|---|---|---|---|---|
| PIL-1 | Closed | Local source workflow must use real discovery, fetch, and extraction adapters instead of test-only boundaries | Local Sources tab runtime workflow | archive |
| PIL-2 | Closed | Local shell source routes and frontend controls must expose the complete source workflow without `501` under `start.sh` | Operator source discovery, manual intake, capture, readiness approval, and recovery | archive |
| PIL-3 | Closed | Brave Search credential dependency must have actionable failure behavior and setup documentation | Fresh local environments using automatic source discovery | archive |
| PIL-4 | Closed | Artifact review route must adapt active artifact sets into shell-visible review state | Browser review and approval of imported Research Brief, Script, and Storyboard artifacts | archive |
| PIL-5 | Closed | Narration preview reads must surface blocked workflow state without transport failure | Operator progression from approved Script to narration generation | archive |
| PIL-6 | Deferred | Agent handoff local-shell workflow remains intentionally unwired | Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md` | active |
| PIL-7 | Closed | Local Kokoro and alignment prerequisites must be reproducible and fail actionably | Production narration audio and speech timing on fresh local environments | archive |
| PIL-8 | Closed | Production narration and timeline services must be reachable from local startup and operator surfaces | Normal backend routes, scriptable commands, renderer preflight, and Narration/Subtitles tab workflow | archive |
| PIL-9 | Closed | Active media registrations and stale state must remain coherent across pipeline capabilities | Narration readiness, production timeline readiness, renderer preflight, and operator next-action state | archive |
| PIL-10 | Closed | Video-script output must provide structured storyboard-to-script linkage | Canonical production timeline generation from newly authored and migrated editorial bundles | archive |
| PIL-11 | Closed | Render-package lifecycle must consume canonical timeline and visual-materialization identities | `render-package-handoff-lifecycle` | archive |
| PIL-12 | Closed | Structured visual state must remain coherent across editorial, asset, workspace, and renderer boundaries | Issue 6 completion and later render-package inputs | archive |
| PIL-13 | Closed | Canonical video-script output must emit structured scene visual requirements | Newly authored editorial bundles after the storyboard schema advances | archive |
| PIL-14 | In progress | Repo-versioned producer skill must author the canonical render-package contract | `surface-production-workflow-and-quality` quality-review package extension | active |
| PIL-15 | Closed | Production render-package and renderer adapters must be wired into local startup | `complete-local-render-runtime` | archive |
| PIL-16 | Closed | Operator render-package request, import, preview, and approval reachability needs a confirmed owner | Ownership split recorded in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | archive |
| PIL-17 | In progress | Operator render-package lifecycle must be reachable through the local shell | `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |
| PIL-18 | In progress | Technical renders need explicit review-candidate and publish-candidate quality gates | `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md` | active |
| PIL-19 | Open | Quality analyzers must have actionable local-tool capability checks and setup documentation | Fresh local environments assessing technical renders | active |
| PIL-20 | Open | Representative sample must exercise the public production workflow reproducibly | Issue 14 acceptance through `surface-production-workflow-and-quality` | active |

## PIL-6: Agent handoff local-shell workflow remains intentionally unwired

Status: Deferred
Introduced by: surface-artifact-review-shell apply clarification
Needed by: Future `wire-agent-handoff-local-shell` change described in `planning/issues/2026-07-08-handoff-workflow-issues.md`
Required closure:
- Construct and inject `AgentSkillHandoffService`, expose task creation/discovery/status/result-import operations, and connect them to the canonical research/script/storyboard artifact-set request.
- Preserve manual JSON import and a readable empty handoff collection until that future change owns the end-to-end workflow.
Verification:
- `npm test -- tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` verifies the current manual workflow returns `handoffs: []` without a transport failure or false pending state.

## PIL-14: Repo-versioned producer skill must author the canonical render-package contract

Status: In progress
Introduced by: render-package-handoff-lifecycle dependency-surface audit; reopened by surface-production-workflow-and-quality dependency audit
Needed by: `surface-production-workflow-and-quality` quality-review package extension
Required closure:
- Extend the canonical package/public read contract with deterministic caption placement regions, representative review timestamps, scene/visual-requirement roles, expected evidence members, and attribution identities required by quality assessment.
- Update the repo-versioned `video-render-package` producer references, finalizer, and eval fixtures to emit the extension without editing approved upstream artifacts or promoting final output.
- Preserve legacy package technical-render compatibility with explicit quality-regeneration guidance, deterministic finalization, byte-identical reruns, meaningful successor versioning, member closure, and previous-valid preservation.
Verification:
- `surface-production-workflow-and-quality` Tasks 1.3–1.4, 5.2, 7.1–7.3, and 7.5: package/producer contract tests, finalizer/eval fixtures, representative lifecycle/sample evidence, strict validation, and final dependency/public-surface audit.
- Prior Issue 8 closure evidence: `.codex/skills/video-render-package/SKILL.md`, progressive contract/recovery/evaluation references, four producer eval cases, and `scripts/finalize-manifest.ts` implemented the original stable contract.
- Prior `tests/16_video-render-package-skill/finalize-manifest.test.ts` evidence passed initial creation, public-schema validity, byte-for-byte idempotency, meaningful successor versioning, undeclared-content rejection, and previous-valid preservation; skill validation, build, and the focused 31-test package/finalizer gate also passed.

## PIL-17: Operator render-package lifecycle must be reachable through the local shell

Status: In progress
Introduced by: complete-local-render-runtime dependency-surface audit
Needed by: `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Construct and inject the render-package handoff workflow in default local startup and expose package request creation, external-skill invocation guidance, result discovery/import, rerun recovery, manifest-owned preview, and exact package approval through typed backend and frontend surfaces.
- Delegate validation, activation, readiness, and approval to the existing handoff, package, and approval services without launching an AI agent or duplicating their invariants in routes or React.
- Preserve the existing scriptable handoff/package operations and prove partial failures do not discard a prior active package or other readable render state.
Verification:
- `surface-production-workflow-and-quality` Tasks 5.1–5.6, 6.1–6.2, 6.5, and 7.5: startup/facade/route integration, frontend workflow tests, command reachability, focused/full gates, and final public-surface audit.
- `surface-production-workflow-and-quality` Task 5.1 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality` passed twice consecutively at 22 files / 94 tests, followed by `npm run build && git diff --check`. The root-public read-only facade preserves every readable sibling and sanitizes subread failures across package-handoff, package preview/readiness, approval, technical-render, report, frame, and review resources. Mutations and runtime construction remain Tasks 5.2–5.3, so this is boundary implementation rather than runtime capability.
- `surface-production-workflow-and-quality` Task 5.2 boundary evidence: the focused 22-file / 96-test gate, build, and diff check passed. Exact package request/status/import/rerun, approval, render, assessment, baseline, and publish-review inputs now delegate unchanged to the owning services, while missing focused-shell dependencies are typed unavailable. Default startup and route/UI reachability remain Tasks 5.3–6.5.
- `surface-production-workflow-and-quality` Task 5.3 runtime evidence: `npm test -- tests/18_surface-production-workflow-and-quality tests/17_complete-local-render-runtime/backend-render-runtime.test.ts && npm run build && git diff --check` passed 24 files / 99 tests. Default startup constructs the package-specific handoff, package, renderer, durable quality, analyzer, service, and facade graph; a facade request/status round trip is reachable while explicit focused-shell absence remains supported. HTTP/UI reachability remains Tasks 5.4–6.5.
- `surface-production-workflow-and-quality` Task 5.4 route evidence: the 26-file / 115-test route/client gate, build, and diff check passed. Shared DTO/client types and aggregate/package/render/quality route families delegate exact identities and preserve typed 200-level optional-dependency absence. Frontend reachability remains Tasks 6.1–6.5.
- `surface-production-workflow-and-quality` Task 5.5 integration evidence: the 26-file / 113-test route/runtime gate, build, and diff check passed valid mutation, stale conflict, failed-import prior-state preservation, partial sibling, safe diagnostic, missing optional dependency, and default-root reachability cases. Frontend reachability remains Tasks 6.1–6.5.
- `surface-production-workflow-and-quality` Task 5.6 lifecycle evidence: the 27-file / 114-test route/runtime gate, build, and diff check passed a public facade/Fastify lifecycle across deterministic package request/import/approval, technical-output discovery, quality assessment, representative-frame evidence, baseline acceptance, accepted publish promotion, rejected recovery, and durable ordered decision history. PIL-17 stays In progress for frontend reachability and the final public-surface audit.
- `surface-production-workflow-and-quality` Task 5.4 corrective contract evidence: Section 6 preparation found that request submission was reachable but the aggregate did not prepare the exact current-project request, which would have forced React to own canonical artifact paths and schema declarations. Public RED failed 1 file / 3 tests. The backend now derives the registered production-timeline input and canonical `video-render-package.v1` outputs, exposes independent available/blocked/unavailable request state, and injects the builder at default startup. The focused request/startup/route gate passed 3 files / 10 tests and `npm run build` passed. PIL-17 remains In progress for Tasks 6.1–6.2 UI reachability and later smoke/final audit.
- `complete-local-render-runtime` Task 6.4 evidence: the Section 6 gate passed 5 files / 43 tests with a clean TypeScript build and diff check. Render/Outputs contain no request, import/rerun, preview, or explicit package-approval controls, while scriptable package and exact-package start commands remain reachable. Task 7.3 retains the final dependency/public-surface audit before this record can become `Deferred` to the named Issue 14 owner.
- `complete-local-render-runtime` Task 7.3 deferral evidence: the 10-file / 42-test public-entrypoint/startup/route/UI audit passed. README and `docs/render-package.md` document the interim scriptable package boundary and assign operator request/import/rerun, preview, and explicit package approval to Issue 14 / `surface-production-workflow-and-quality`. Graceful absence and named ownership are verified; PIL-17 is Deferred.

## PIL-18: Technical renders need explicit review-candidate and publish-candidate quality gates

Status: In progress
Introduced by: complete-local-render-runtime dependency-surface and scope audit
Needed by: `surface-production-workflow-and-quality` from Issue 14 in `planning/issues/2026-07-10-production-video-pipeline-issues.md`
Required closure:
- Add immutable, exact-input-bound quality reports with black/frozen-frame, caption coverage/safe-area/reading-speed, loudness/peak, resolution/FPS, traceability, attribution, representative-frame, policy, and tool-version evidence.
- Preserve technical outputs after failed assessment, create `review-candidate` only after current automated gates pass, and create `publish-candidate` only after an exact-hash-bound human checklist and warning disposition.
- Surface current/stale classification and full recovery evidence through scriptable, backend, and frontend boundaries without making a legal judgment about rights-sensitive media.
Verification:
- `surface-production-workflow-and-quality` Tasks 1.1–4.5, 5.4–5.6, 6.3–6.5, and 7.3–7.5: deterministic domain/adapter tests, durable report and decision restart tests, route/UI evidence, representative sample, documentation, and final integration audit.
- `surface-production-workflow-and-quality` Tasks 2.1–2.2 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 7 files / 42 tests. The root-public project-local repository now proves isolated assessment/report persistence, monotonic state, immutable deterministic report versions, active-pointer-last publication failure preservation, append-only diagnostics/review history, restart reads, and sanitized corruption recovery; service/runtime ownership remains Tasks 2.3–2.5 and 5.3.
- `surface-production-workflow-and-quality` Task 2.3 boundary evidence: the focused quality/build/diff gate passed 8 files / 44 tests. A root-public decorator now revalidates exact output bytes/attempt, package/approval, upstream, policy, and attribution identities immediately before assessment creation and report publication, returns typed stale/blocked results, and preserves the previous active report; lifecycle scheduling remains Task 2.4 and startup composition remains Task 5.3.
- `surface-production-workflow-and-quality` Task 2.4 boundary evidence: the focused quality/build/diff gate passed 9 files / 47 tests. The root-public injected service now durably queues before returning, suppresses duplicate active work, runs analyzers through a deterministic scheduler, records success/failure diagnostics, publishes only through the exact-input guard, and reconciles unowned queued/running work as interrupted after restart; default runtime construction remains Task 5.3.
- `surface-production-workflow-and-quality` Task 2.5 boundary evidence: the focused quality/build/diff gate passed 10 files / 52 tests. The root-public scriptable command delegates start/read/baseline/review operations without exposing private paths, while consolidated service evidence covers successful and blocking reports, analyzer failure, concurrent identity change, duplicate start, restart recovery, prior-report preservation, missing projects, and malformed assessment input.
- `surface-production-workflow-and-quality` Phase 1 gate: `npm test && npm run build && git diff --check` passed 201 test files / 665 tests with 1 opt-in real-render smoke skipped; build and diff check were clean. The completed-phase dependency audit found no declared blocker, and the external-configuration audit found no newly introduced env var, credential, binary, port, provider, or feature flag. PIL-18 remains In progress because Phase 2 owns analyzer/frame/human evidence and Phase 3 owns runtime reachability.
- `surface-production-workflow-and-quality` Task 3.3 boundary evidence: the focused quality gate passed 13 files / 70 tests with a clean TypeScript build and diff check. After explicit user approval, the v1 policy and design/spec artifacts now freeze normalized 5% caption safe-area insets. The structured analyzer measures exact cue coverage, reading speed, and declared layout with cue/scene findings, and returns blocking `unverifiable-caption-layout` when placement evidence is absent; runtime input composition remains Task 5.3.
- `surface-production-workflow-and-quality` Task 3.4 boundary evidence: the focused quality gate passed 14 files / 72 tests with a clean TypeScript build and diff check. The injected traceability analyzer now cross-checks immutable package members, materialization hashes, and registry assets; returns exact attribution evidence; blocks missing/mismatched links; and retains rights-sensitive metadata as non-blocking reviewer warnings without legal conclusions. Report aggregation and production input composition remain Tasks 3.5 and 5.3.
- `surface-production-workflow-and-quality` Task 3.5 boundary evidence: the focused quality gate passed 15 files / 74 tests with a clean TypeScript build and diff check. A composed analyzer now emits all 12 versioned policy checks, persists effective thresholds and exact attribution through report assembly, retains non-blocking rights warnings, and produces blocking policy findings without advancing candidacy. Representative-frame promotion and runtime composition remain Tasks 4.4 and 5.3.
- `surface-production-workflow-and-quality` Phase 2 gate: `npm test && npm run build && git diff --check` passed 212 test files / 704 tests with 1 opt-in real-render smoke skipped. Root-public deterministic frame extraction/persistence, semantic baseline comparison and lineage, exact-current human decisions, and restart-safe strongest-current classification are verified. PIL-18 remains In progress because Tasks 5.4–6.5 own backend/frontend reachability and honest operator presentation.
- `surface-production-workflow-and-quality` Task 5.2 boundary evidence: the 22-file / 96-test focused gate and build passed with exact-output assessment, baseline, and publish-review delegation through the root-public facade. Route/UI reachability remains Tasks 5.4–6.5, so PIL-18 stays In progress.
- `surface-production-workflow-and-quality` Task 5.3 runtime evidence: default startup now constructs the project-local quality repository, exact-input guard, production FFmpeg/FFprobe/caption/traceability/frame/policy analyzers, scheduler, service, and facade injection. The combined 24-file / 99-test gate and build passed; PIL-18 stays In progress for route/UI reachability.
- `surface-production-workflow-and-quality` Task 5.4 route evidence: the 26-file / 115-test route/client gate and build passed with exact assessment, frame, baseline, and review identities plus typed safe diagnostics. PIL-18 stays In progress for frontend presentation and lifecycle smoke.
- `surface-production-workflow-and-quality` Task 5.5 integration evidence: the 26-file / 113-test route/runtime gate passed stale identity, failed-import preservation, partial readable evidence, sanitized private failures, optional dependency, and root startup cases. PIL-18 stays In progress for the full backend lifecycle and frontend workflow.
- `surface-production-workflow-and-quality` Task 5.6 lifecycle evidence: the 27-file / 114-test public backend lifecycle gate proved review-candidate follows assessment/evidence and publish-candidate follows only accepted baseline-bound review; rejection preserves evidence and returns regeneration recovery. PIL-18 stays In progress for honest frontend presentation and final audit.
- `complete-local-render-runtime` Task 6.4 UI evidence: the Section 6 gate passed 5 files / 43 tests with a clean TypeScript build and diff check. Successful media is labeled `Successful technical renders`; failed retry history preserves the previous success; no publish-candidate wording or quality controls are exposed. Task 7.1 documentation and Task 7.3's final audit remain before deferral.
- `complete-local-render-runtime` Task 7.1 documentation evidence: the README-linked local runtime guide calls the video/audio/duration smoke technical integrity only and explicitly leaves representative review, caption safe-area/readability, loudness, attribution, perceptual checks, and publish-candidate thresholds to Issue 14 / `surface-production-workflow-and-quality`. Task 7.3 retains the final audit before deferral.
- `complete-local-render-runtime` Task 7.3 deferral evidence: the 10-file / 42-test public/startup/route/UI audit passed after the full 612-test gate. UI and docs consistently label outputs and smoke evidence as technical renders, expose no publish-candidate quality controls, and name Issue 14 / `surface-production-workflow-and-quality` as owner. PIL-18 is Deferred.

## PIL-19: Quality analyzers must have actionable local-tool capability checks and setup documentation

Status: Open
Introduced by: surface-production-workflow-and-quality external dependency and configuration audit
Needed by: Fresh local environments assessing technical renders
Required closure:
- Reuse the supported local FFmpeg and FFprobe process boundaries and detect the exact probe, blackdetect, freezedetect, EBU R128/loudness, and frame-extraction capabilities required by the v1 quality policy.
- Return typed actionable first-use/setup/compatibility guidance for missing binaries, filters, unsupported output, timeouts, or parse failures without silent fallback or raw process errors.
- Document clean-machine prerequisites, supported tool metadata, policy thresholds, and the opt-in representative sample command in a README-linked guide; no new credential, environment variable, provider, or hosted service is introduced.
Verification:
- `surface-production-workflow-and-quality` Tasks 3.1–3.6, 5.3–5.5, 7.3–7.5: adapter/parser tests, default-startup construction, route error mapping, clean-machine documentation inspection, opt-in sample, and final external-config audit.
- `surface-production-workflow-and-quality` Task 3.1 boundary evidence: the focused quality gate passed 11 files / 61 tests with a clean TypeScript build and diff check. Root-public parsers now normalize captured FFprobe stream/duration/resolution/FPS metadata and FFmpeg blackdetect, freezedetect, and EBU R128 variations without partial parse success; production invocation, timeout/cancellation, capability recovery, startup, and documentation remain Tasks 3.2, 3.6, 5.3–5.5, and 7.4–7.5.
- `surface-production-workflow-and-quality` Task 3.2 boundary evidence: the focused quality gate passed 12 files / 67 tests with a clean TypeScript build and diff check. The root-public production analyzer uses a shell-free bounded process executor, enforces timeout/cancellation, captures ordered logs, records detected FFmpeg/FFprobe/filter metadata, and returns sanitized actionable missing-binary/filter/parse failures. Default startup composition and discoverable clean-machine setup remain Tasks 5.3 and 7.4, so PIL-19 stays Open.
- `surface-production-workflow-and-quality` Task 3.6 boundary evidence: the focused quality gate passed 16 files / 77 tests with a clean TypeScript build and diff check. Production media, caption, traceability, and policy analyzers now compose behind the existing FFmpeg/FFprobe diagnostics; clean-machine missing-tool cases return exact install/PATH guidance before input reads or execution. The external-configuration audit found no new env var, credential, provider, or silent fallback. Default startup reachability and discoverable setup documentation remain Tasks 5.3 and 7.4, so PIL-19 stays Open.
- `surface-production-workflow-and-quality` Phase 2 gate: the 212-file / 704-test full gate and build passed after bounded FFmpeg representative-frame extraction proved actionable missing/failure guidance and guaranteed temporary cleanup. The phase introduced no env var, credential, port, provider, feature flag, or hosted service. PIL-19 remains Open because Task 5.3 owns default startup construction and Task 7.4 owns discoverable clean-machine setup documentation.
- `surface-production-workflow-and-quality` Task 5.1 verification stabilization: repeated parallel-suite failures showed the process boundary could publish a successful exit before both captured streams had ended. It now waits for stdout and stderr completion after process close; the focused 22-file / 94-test suite passed twice consecutively while timeout/cancellation tests remained green. PIL-19 stays Open for startup construction and discoverable setup documentation.
- `surface-production-workflow-and-quality` Task 5.3 runtime evidence: default startup constructs production quality readers and analyzers from existing renderer FFmpeg/FFprobe checks and bounded process/file boundaries, with typed focused-shell absence and no new env var, credential, port, provider, or hosted dependency. PIL-19 stays Open solely for Task 7.4 setup documentation and the final external-config audit.

## PIL-20: Representative sample must exercise the public production workflow reproducibly

Status: Open
Introduced by: surface-production-workflow-and-quality dependency-surface and acceptance audit
Needed by: Issue 14 acceptance through `surface-production-workflow-and-quality`
Required closure:
- Pin a 20–30 second Path of Exile sample profile with 2–3 required scene roles, exact current upstream/package/member/asset identities, traceable attribution, and explicit representative-frame timestamps/baseline lineage.
- Expose the sample through a root command and the local frontend using the same handoff, package, approval, renderer, quality, and review boundaries as ordinary projects rather than a parallel demo renderer.
- Keep real media generation opt-in, persist generated evidence as project artifacts, and fail with typed prerequisite/drift guidance when tools, inputs, assets, or baselines are missing or changed.
Verification:
- `surface-production-workflow-and-quality` Tasks 5.6, 6.5, and 7.1–7.5: public-boundary lifecycle tests, frontend smoke, deterministic sample-contract gate, opt-in real render/assessment, documentation, and final dependency/public-surface audit.
- `surface-production-workflow-and-quality` Task 5.4 boundary evidence: the sample endpoint is reachable but explicitly returns `representative-sample-unavailable` until Phase 4 supplies the production orchestrator, preserving honest graceful behavior without a parallel demo path.
- `surface-production-workflow-and-quality` Task 5.6 boundary evidence: deterministic backend lifecycle coverage exercises the same public handoff/package/approval/render/quality/evidence/review facade and routes reserved for the representative sample. PIL-20 remains Open for the pinned Path of Exile contract and opt-in real media proof in Section 7.
