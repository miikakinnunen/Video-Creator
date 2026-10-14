## Context

`production-package-request-builder.ts` reads workspace registrations, checks only the timeline path/type, and returns a timeline-only request. `production-workflow-service.ts::createPackageRequest` passes the submitted request directly to handoffs without fresh preparation. Default startup already constructs materialization and asset services, but does not expose a runnable production-backed composition command to the producer. `ensureAssetRegistry` can create/register an empty registry; visual `readState` never creates a ledger. A first `recordUnresolved` mutation currently fills other requirements with unresolved entries, but using that operation to reset existing fulfilled entries would be unsafe.

The archived workflow-progression repair changed navigation rather than these contracts. Current import still requires all six identities. In the inspected World of Warcraft Forever project, 15 generated-graphic requirements are approved, all six WAV identities agree with the canonical 304853 ms timeline, and neither visual ledger nor registry exists. This is evidence for a graphics-only first-run regression, not permission to mutate that project during proposal or implementation tests.

## Goals / Non-Goals

**Goals:**
- Make the explicit request mutation prepare the missing records and produce a complete, usable authoring handoff.
- Keep unresolved graphics honest while allowing the producer to fulfill them through a runnable public boundary.
- Preserve fulfilled entries, exact upstream identities, approvals, previous packages, and rerun selection.
- Prove default-startup, API/client, CLI, finalizer, and import interoperability across restart.

**Non-Goals:**
- Automatically run or supervise an agent, or approve/render/publish its result.
- Add stock search, image generation, footage replacement, or new candidate-intake adapters. Existing fulfilled media remains usable; unresolved media must be resolved through its existing workflow before this graphics-only automatic preparation path can proceed.
- Change narration, timeline allocation, rights decisions, member validation, or the six-field package contract.
- Repair stale/corrupt ledgers implicitly or migrate the operator's production project as part of implementation.

## Decisions

### 1. Preparation is an explicit mutation, with a separate inspection boundary

Split the current builder into nonmutating eligibility/request inspection and explicit preparation consumed by `createPackageRequest`. Inspection reports missing preparable state as an actionable preparation opportunity, not a render-ready claim; it must not initialize files, reserve tasks, or record unresolved entries when dashboards load. Avoid indirectly calling initializing asset readers in this new inspection path. Scope this guarantee to preparation reads; existing unrelated read side effects are not redesigned.

On creation, read current storyboard metadata/approval, timeline readiness, narration/caption bindings, and existing visual/registry state through public services. Reject stale or corrupt state before writing preparation artifacts. Then ensure the registry, initialize missing ledger coverage, reload workspace registrations and domain versions, and derive the actual handoff. Compare submitted canonical input declarations/outputs and upstream context to current evidence; a stale browser payload returns typed refresh guidance and cannot create a misleading task. Preserve operator constraints when compatible with the bounded policy; reject conflicting instructions rather than silently replacing them. Do not rely solely on registered timeline presence.

Alternative: mutate during aggregate GET. Rejected because opening a project would change its upstream identities. Alternative: simply require all visual entries fulfilled before request creation. Rejected because supported original graphics are authored by the external skill itself.

### 2. Add an idempotent ledger initialization operation

Add a public materialization operation (for example `prepareForAuthoring`) that creates complete unresolved coverage when absent, and returns unchanged for a complete ledger bound to the same current storyboard/approval. Preserve existing fulfilled, unresolved, and failed entries; never overwrite them with generic unresolved state. A stale storyboard binding or malformed ledger blocks with existing recovery actions rather than rebinding old fulfillment to a new approval. Use domain persistence/version/hash and workspace registration; no facade, CLI, or skill writes upstream JSON directly.

Initialization is structurally valid but visual readiness remains blocked until every entry is fulfilled. Existing failed entries block authoring eligibility. Existing fulfilled entries must still pass declaration/file/registry checks. Only supported `typography-only` and `generated-graphic` unresolved entries qualify for bounded composition authoring. Missing/unsupported footage or image treatment returns exact scene/requirement recovery; this change does not silently convert it to typography.

Alternative: loop `recordUnresolved` over every scene. Rejected because it can overwrite valid fulfillment and produces unnecessary versions. Reuse shared mutation/persistence machinery beneath an explicit operation.

### 3. Declare exact required inputs and bounded authorization

The post-preparation request declares the registered editorial artifact set, production timeline, narration state, rich subtitles and SRT/VTT exports, visual ledger, and asset registry, plus verified audio artifacts referenced by the timeline. Cross-check every declaration's artifact ID/path/type against workspace metadata, with normalized contained paths. Storyboard approval stays identified through the canonical approval/timeline context; do not invent a standalone storyboard file registration.

Keep schemaVersion 1 and the canonical manifest/report outputs. Emit deterministic requirement-scoped instructions authorizing only the supported original composition treatments already requested by the approved storyboard, identifying scene/requirement IDs and the exact local command. Define a stable authorization representation in the existing instructions field and share its parser/formatter between preparation and the helper; ordinary arbitrary prose alone must not grant a wider mutation policy. This authorization is operator intent and scope, not an authentication mechanism. Previously fulfilled media is reused with attribution; no new media permissions are inferred.

Distinguish request authorability from visual readiness in backend resources and UI copy. The primary action remains explicit request creation, described as preparing inputs for external authoring; rendering stays gated by the fulfilled ledger, valid imported package, and exact approval.

### 4. Supply a production-backed local command

Add a repository script (for example `scripts/render-package-visuals.ts`) and documented npm invocation accepting an explicit project root, task request, operation, and declaration JSON file. Support current preparation/identity inspection and `record-composition`; construct shared production materialization/asset dependencies rather than embedding persistence paths or using fixture services. Extract/reuse the relevant startup factory if needed. The command must work for projects outside the repository workspace, including mounted project roots, without dependence on server process counters, private persistence filenames, speech/search providers, or network services.

Verify project/task identity, normalized request containment, canonical handoff contract, current approved storyboard, requirement kind, and bounded request authorization before mutation. Reject wrong-project, stale approval, unknown requirement, unsupported declaration, unsafe/symlinked paths, and absent authorization with structured errors and no fulfillment change. Sequential same-project mutations avoid lost ledger updates; test conflicts/revalidation and reuse existing service serialization where available. `record-composition` uses the root-public service/command boundary and returns the new ledger/registry registrations. The helper never imports, approves, renders, or updates task status/results.

The producer uses this command for existing unresolved graphics, then rereads all six identities before finalization. Missing ledger stays a stop/recovery condition for legacy requests until explicit app preparation; it is not silently fabricated by the skill. Update skill instructions/references/evals to show the actual runnable boundary.

Alternative: document an injected TypeScript command without a runnable dependency factory. Rejected because it reproduces the current gap. A generic media-resolution CLI is outside this fix and remains governed by existing candidate-intake contracts.

### 5. Failure and retry semantics preserve evidence

Preparation may successfully initialize registry/ledger before later task allocation fails. Keep that valid preparation state; retry is idempotent and does not manufacture fulfillment. No global transaction across all domain services is promised. Persist/registration failures must return actionable issues and prevent handoff creation; each service retains its existing failed-update preservation. Preserve previous ledger versions and active packages. Re-read identities after preparation and immediately before publishing the request; detect conflicting storyboard/approval changes and require refresh. Do not overwrite old request/status/result files to upgrade an existing task. Legacy timeline-only tasks remain discoverable and get explicit new-request/preparation recovery guidance.

### 6. Verify the public path, not only builder fixtures

Use a temporary project containing a fully approved graphics-only storyboard, generated narration/captions, and a canonical timeline with no assets directory or materialization ledger. Exercise the production API client and default services: inspect without preparation writes; explicitly request; confirm complete unresolved ledger and empty registered registry; restart; invoke the actual CLI to record every composition; reread current identities; finalize a minimal local package with required qualityReview and member closure; import through the selected task; prove current package readiness and explicit approval eligibility. External speech/alignment may be deterministic test boundaries; preparation, CLI dependency construction, persistence, finalizer, and import may not be mocked. HyperFrames creative proof can use an opt-in local smoke with existing tool checks; a fake preview must not be presented as creative validation.

Negative scenarios include missing/stale timing or approval, stale submitted request, mixed unsupported requirements, failed/invalid/stale ledger, tampered fulfilled media, command authorization/path violations, injected missing dependencies, registration failure, retry, concurrent mutation, and prior-package preservation. Run producer universal evaluation cases and focused regression suites, build, strict OpenSpec validation, and diff checks. Broaden to the full suite once at the completion gate.

## Risks / Trade-offs

- [Authorability mistaken for render readiness] → Separate backend evidence and UI wording; unresolved remains blocking for sealing/import/render.
- [Initialization silently erases visual decisions] → Only create missing current coverage; stale/corrupt evidence blocks and complete current ledgers are unchanged.
- [Hidden provider/runtime dependencies in the CLI] → Shared narrow production factory, explicit project locator, and subprocess smoke without providers or running server.
- [Input changes between inspection, preparation, and recording] → Fresh identity comparison and typed refresh/conflict results; no automatic rebinding.
- [Partial preparation followed by task failure] → Keep valid records and make retries idempotent; preserve package and task history.
- [Broad legacy instructions mistaken for permission] → Deterministic scoped authorization, kind checks, and explicit refresh guidance.

## Migration Plan

Ship domain preparation and request wiring, then the CLI/producer bridge and end-to-end proof. Existing ready ledgers and registered media retain their identities on unchanged preparation. Existing incomplete projects initialize only on explicit creation. Existing requests are not rewritten; operators create a refreshed request after preparation. Document the recovery from a timeline-only task in `docs/render-package.md` and surface it in external invocation/rerun guidance. Rollback disables the new preparation/bridge controls without deleting valid ledgers, registries, prior packages, or task history.

## Dependency and Configuration Audit

No formal blocked-by change is declared; all consumed capabilities are already archived. Public service dependencies are: workspace load/register; editorial active set/metadata and current approval; timeline readiness; narration/caption/audio registrations; asset ensure/read/usage/attribution; visual initialization/read/record-composition/validate; handoff create/discover/status/import/rerun; package finalize/import/readiness/approval metadata. Tasks cover every added call and startup/command/route/UI link.

Existing generic asset editing, rights decisions, media candidate resolution, failure/unresolved recording, historical package reads, technical rendering, and quality publishing retain existing entrypoints. They are not newly exposed by this change. Its unresolved-media path blocks actionably and does not promise a new media UI or delegate ownerless automatic acquisition. PIL-6 remains the separate named editorial-agent workflow owner. Reuse archived PIL-11/12/14/15 evidence for contracts, not as proof of this missing preparation/CLI path; add new Open records for that path rather than reopening unrelated verified closure.

No new runtime package, binary, env var, credential, port, provider/model, or hosted dependency is introduced. Existing Node >=22, repository-installed tsx, and writable project root are checked at the local command entrypoint with actionable invocation/path diagnostics. HyperFrames/browser/FFmpeg prerequisites remain governed by existing render documentation and preflight. README and render-package docs must include the new command and legacy recovery; missing command/runtime/setup is an Open integration obligation until tested.

## Open Questions

None blocking. Exact exported type names and authorization formatting may be settled during implementation while preserving the normative scope, idempotency, and failure behavior above.
