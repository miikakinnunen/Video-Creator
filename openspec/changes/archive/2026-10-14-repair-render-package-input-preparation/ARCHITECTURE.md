# Architecture: Repair Render Package Input Preparation

## What This Slice Built

An approved graphics-only project can now create a complete render-package request even when its visual ledger and asset registry do not yet exist. Opening the workflow inspects current inputs without preparing them; explicitly creating a request initializes the missing records and declares the full input set. An external producer can then record approved original graphics through a local command, obtain fresh input identities, and submit a package through the existing application import workflow. Pending graphics remain visible blockers until fulfilled.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/production-workflow/production-package-preparation-inspector.ts` | Checks current approval, timeline, registry and visual evidence without initializing files; reports authorability separately from visual readiness. |
| `src/production-workflow/production-package-request-builder.ts` | Derives complete canonical declarations and preparation summaries; its `prepare` method is read-only. |
| `src/production-workflow/production-workflow-service.ts` | Revalidates submitted intent, prepares registry/ledger, rereads inputs and allocates a new request; retains application lifecycle operations. |
| `src/production-workflow/render-package-visual-authorization.ts` | Formats and parses versioned graphic scope, registered inputs and compatible operator constraints inside handoff instructions. |
| `src/production-workflow/render-package-visual-producer.ts` | Checks stored task authority and current inputs, records scoped compositions, and returns refreshed identities; does not publish task results. |
| `src/visual-materialization/visual-materialization-service.ts` | Adds idempotent `prepareForAuthoring` and expected-approval/ledger guards for recording; domain persistence owns writes and registration. |
| `src/visual-materialization/index.ts` | Adds preparation failure/conflict issue codes without changing the ledger schema version. |
| `src/visual-materialization/production-visual-runtime.ts` | Constructs shared production asset, storyboard and materialization dependencies, with project location and contained-file verification. |
| `src/assets/asset-rights-registry-service.ts` | Adds inspection of existing registry bytes without initialization; explicit creation uses the existing ensure operation. |
| `src/timeline/production-timeline-runtime.ts` | Shares production timeline construction between startup and CLI; does not generate narration. |
| `src/artifacts/research-script-storyboard-artifact-service.ts` | Exposes editorial and approval-metadata reads without workspace initialization. |
| `src/approvals/approval-workflow-service.ts` | Exposes current approval reads without initializing approval storage. |
| `src/narration/production-speech-timing-service.ts` | Exposes timing readiness from stored narration, audio hashes and timing, without an alignment provider. |
| `src/sources/source-discovery-capture-service.ts` | Exposes stored source-collection reads without search or capture services. |
| `src/entrypoint/visual-materialization-command.ts` | Dispatches the public `prepare-for-authoring` domain operation and returns portable diagnostics. |
| `src/entrypoint/render-package-visual-command.ts` | Builds provider-free producer dependencies, validates project/input containment and coordinates producer writes with a process lock. |
| `scripts/render-package-visuals.mjs` | Checks Node/tsx setup, parses CLI arguments and writes JSON success/failure output. |
| `package.json` | Exposes the launcher as `npm run render-package:visuals`; adds no runtime dependency. |
| `src/index.ts` | Exports preparation, authorization, runtime, producer and command contracts for public callers. |
| `src/backend/start.ts` | Wires real timeline/visual factories, preparation inspection and explicit mutation dependencies into default startup. |
| `src/backend/server.ts` | Returns typed package-request creation outcomes through the existing route. |
| `src/shared/shell-contracts.ts` | Defines the creation response union, including failures returned with HTTP success. |
| `src/frontend/api-client.ts` | Exposes the typed creation result to frontend callers. |
| `src/frontend/app-state.ts` | Retains creation failure feedback even when no task ID was allocated. |
| `src/frontend/production-workflow-presentation.ts` | Labels the explicit preparation action and preserves lifecycle gating. |
| `src/frontend/App.tsx` | Shows pending graphics and subject-specific recovery; checks creation status before treating the action as successful. |
| `src/agent-handoff/agent-skill-handoff-service.ts` | Adds prepared-command and legacy-task recovery guidance while retaining handoff lifecycle ownership. |
| `.codex/skills/video-render-package/SKILL.md` | Directs external authors through the runnable producer boundary and fresh identities. |
| `.codex/skills/video-render-package/references/contract-map.md` | Maps producer inputs and public contracts; does not define a new package schema. |
| `.codex/skills/video-render-package/references/producer-command.md` | Documents exact inspect/record invocation, setup, scope and lock recovery. |
| `.codex/skills/video-render-package/references/recovery-and-report.md` | Documents explicit new-request recovery and application ownership of import/approval/render. |
| `.codex/skills/video-render-package/references/evaluation.md` | Defines producer checks and separates structural evidence from browser proof. |
| `.codex/skills/video-render-package/references/eval-cases.json` | Supplies the four producer evaluation cases. |
| `README.md` | Links local producer setup and invocation. |
| `docs/render-package.md` | Explains preparation, supported graphics, refreshed identities and legacy recovery. |

The slice's acceptance tests and reusable temporary-project helpers live in `tests/23_repair-render-package-input-preparation/`. Existing materialization-command and production-workflow suites were extended to cover the added service contract, request declarations, startup, creation failures and UI behavior.

## How It Fits Together

The workflow read calls the inspector and builder against current approved editorial, timing, audio and visual evidence. Missing preparable records appear in the response. Explicit request creation compares submitted declarations and constraints with current evidence, ensures the registry, prepares unresolved ledger coverage, then rereads inputs before allocating a complete handoff.

The producer CLI loads that registered request and checks its approved scene scope. `record-composition` delegates to guarded domain recording and returns fresh identities. The producer refreshes all six identities—storyboard approval, timeline, narration, captions, visual ledger and registry—before the existing finalizer seals `render-package/manifest.json` and `render-package/report.md`. Selected-task application import checks current inputs and package members; approval and rendering remain separate actions.

Inspection returns `blocked` issues for stale approval/timing, unsupported or failed visuals, corrupt records or changed registered bytes. Creation returns typed blockers/conflicts or dependency/allocation failures, including HTTP 200 outcomes that callers must inspect; valid partial preparation survives retry. Producer failures return `blocked`/`conflict`; the CLI emits failure JSON on stderr with exit 1, and success JSON on stdout with exit 0.

## Entry Points

- `src/production-workflow/production-workflow-service.ts :: createProductionWorkflowService` — start with `createPackageRequest` for explicit preparation and fresh handoff creation.
- `src/production-workflow/production-package-preparation-inspector.ts :: createProductionPackagePreparationInspector` — start here for read-only eligibility and recovery checks.
- `src/entrypoint/render-package-visual-command.ts :: runRenderPackageVisualCommand` — start here for actual producer construction, containment and recording.

## Key Decisions in Plain Language

- **What:** Inspection and preparation are separate. **Why:** Opening a workflow must not change its preparation files or input identities, and authorable graphics must not imply render readiness.
- **What:** Preparation preserves current entries and valid partial progress; legacy tasks receive new-request guidance. **Why:** Retrying must not erase fulfillment, create redundant versions or rewrite task history.
- **What:** `render-package-visual-authorization.v1` inside `<render-package-visual-authorization>` tags delegates only approved `typography-only` and `generated-graphic` requirements. **Why:** The producer needs precise operator intent checked against current evidence; this scope is not authentication and grants no media acquisition rights.
- **What:** Recording may advance the ledger while other registered inputs remain pinned, and all six package identities are refreshed before sealing. **Why:** Authorized fulfillment changes current evidence without permitting editorial, audio or registry changes; workspace registration hashes retain UTF-8 semantics while frozen media/package members use raw-byte hashes.
- **What:** Producer processes coordinate through `.render-package-visuals.lock`, with fresh reads and domain guards. **Why:** Cooperative writers must avoid lost updates; this is not a transaction against arbitrary application/manual writers.

No material design divergence was recorded.

## What This Slice Does NOT Own

- Does not run or supervise an agent, import its result automatically, approve packages, render or publish; those remain explicit application operations.
- Does not acquire stock media, generate image assets, replace footage or add candidate intake. Existing fulfilled media is reused; unresolved unsupported media requires its existing recovery workflow.
- Does not change narration generation, timeline allocation, rights decisions, package member validation, schema-1 handoffs or the six-field `video-render-package.v1` contract.
- Does not silently repair stale/corrupt records or migrate an operator project. The read-only guarantee covers preparation inspection, not unrelated existing read side effects.
- Does not wire the generic editorial-agent shell workflow; Deferred PIL-6 belongs to `wire-agent-handoff-local-shell`.

## How to Verify

From the repository with Node >=22 and installed dependencies:

```bash
npm test -- tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts
```

This exercises default services, API/client creation, restart, actual producer processes, refreshed identities, the real finalizer and selected-task import, including preservation on stale/tampered output. External search, speech and alignment are deterministic test boundaries; the structural preview is not creative proof.

For real browser proof with the existing HyperFrames, Chrome and FFmpeg tools available:

```bash
VIDEO_CREATOR_PACKAGE_CREATIVE_SMOKE=1 npm test -- tests/23_repair-render-package-input-preparation/real-package-creative-smoke.test.ts
```

Subprocess-sensitive checks need an execution environment that permits Node's socket-type inspection; the recorded sandbox restriction discarded child stdout/stderr. [Final verification notes](final-verification-notes.md) record the passing persisted tests, both browser cases, full suite (1,048 tests), build and strict OpenSpec validation, with evidence limits and setup details.
