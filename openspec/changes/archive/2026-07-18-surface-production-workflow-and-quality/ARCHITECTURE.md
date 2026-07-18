# Architecture: Surface Production Workflow and Quality

## What This Slice Built

The local application now carries a frozen render package through request, external authoring, import, approval, rendering, automated quality assessment, representative-frame review, and an explicit human publish decision. It keeps each result tied to the exact package, output, inputs, policy, frames, and reviewer decision that produced it, so failed or stale quality work cannot erase a valid technical render or be mistaken for publication approval. A pinned 24.8-second Path of Exile sample proves the same production path with real local media tools.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/quality/index.ts` | Defines and validates the public quality contracts: assessments, immutable reports, frames, baselines, decisions, repositories, analyzers, and the three candidate labels. It does not expose the on-disk layout. |
| `src/quality/policy.ts` | Freezes and evaluates the version 1 automated thresholds. It does not run media tools or make human review decisions. |
| `src/quality/project-local-quality-evidence-repository.ts` | Stores assessments, reports, frame bytes, baselines, diagnostics, and decisions as project-local history, publishing mutable pointers last. It does not decide whether current inputs are still valid. |
| `src/quality/revalidating-quality-evidence-repository.ts` | Rechecks the complete current input identity before assessment creation and report publication, preventing concurrent or stale evidence from becoming active. |
| `src/quality/publish-candidate-quality-service.ts` | Orchestrates durable assessment work, report publication, baseline acceptance, review decisions, restart reconciliation, and strongest-current classification. It does not know production filesystem or tool details. |
| `src/quality/media-output-parsers.ts` | Converts supported FFprobe and FFmpeg output into typed probe, black-span, frozen-span, loudness, and peak evidence. |
| `src/quality/production-media-quality-analyzer.ts` | Runs bounded FFprobe/FFmpeg checks, records tool evidence, and turns missing tools, timeouts, or unsupported output into sanitized failures. |
| `src/quality/structured-caption-quality-analyzer.ts` | Measures caption coverage, reading speed, and declared safe-area placement from exact timeline/package evidence. |
| `src/quality/asset-traceability-quality-analyzer.ts` | Cross-checks package members, materialization records, the asset registry, and attribution; rights uncertainty remains a warning rather than a legal conclusion. |
| `src/quality/policy-evaluating-quality-analyzer.ts` | Normalizes analyzer evidence into the twelve version 1 checks and their blocking findings or warnings. |
| `src/quality/representative-frame-evidence.ts` | Plans stable review timestamps, validates PNG evidence, and classifies baseline frame hashes as matched, added, missing, or changed. |
| `src/quality/production-representative-frame-analyzer.ts` | Extracts and validates deterministic review frames in a temporary workspace, returns bytes and identities without private paths, and always cleans up. |
| `src/quality/production-quality-analyzer.ts` | Composes media, caption, traceability, policy, and representative-frame analyzers behind one analyzer contract. |
| `src/quality/production-quality-runtime.ts` | Adapts current workspace, package, renderer, timeline, materialization, and asset data into the durable production quality service used at startup. |
| `src/production-workflow/production-package-request-builder.ts` | Derives the canonical render-package request from the current production timeline so React does not reconstruct artifact paths or schema declarations. |
| `src/production-workflow/production-workflow-service.ts` | Presents package, approval, render, report, frame, and review state as independently recoverable resources and delegates exact-identity mutations to their owning services. |
| `src/production-workflow/representative-sample-profile.ts` | Defines and validates the pinned sample duration, roles, review points, upstream identities, package members, and attributed frozen asset. |
| `src/entrypoint/quality-command.ts` | Provides a small injected command boundary for assessment, report, baseline, and decision operations without owning startup or persistence. |
| `src/entrypoint/representative-sample-command.ts` | Sequences the public production facade through request, import, approval, render polling, and assessment polling for the pinned sample. |
| `src/backend/start.ts` | Constructs the production quality runtime, canonical request builder, and aggregate workflow during normal local-server startup. |
| `src/backend/server.ts` | Exposes typed production-workflow HTTP routes for aggregate reads and exact package, render, assessment, frame, baseline, and review operations. |
| `src/shared/shell-contracts.ts` | Defines the shared DTOs and exact mutation bodies used across the backend and frontend boundary. |
| `src/frontend/api-client.ts` | Calls the production-workflow route family and returns its typed resources to the application. |
| `src/frontend/App.tsx` | Implements the Render and Outputs operator flow, preserves readable sibling evidence on failures, polls active work, and displays honest technical/review/publish labels. |
| `src/render-package/index.ts` | Exports the backward-compatible structured `qualityReview` package contract and its public readiness shapes. |
| `src/render-package/render-package-manifest.ts` | Validates caption regions, semantic scene roles, representative review points, expected members, and attribution identities in package manifests. |
| `src/render-package/render-package-readiness.ts` | Reports whether structured quality evidence is available and gives regeneration guidance for legacy packages without weakening technical rendering. |
| `src/render-package/production-upstream-reader.ts` | Includes current production inputs in the exact package evidence used downstream. |
| `src/render/index.ts` | Exports stable render-output identity and downstream quality classification types. |
| `src/render/durable-render-output-discovery.ts` | Reads historical and current outputs with byte identity, attempt/package/upstream evidence, and current or stale quality classification. |
| `src/render/production-render-output-promoter.ts` | Records output hash and byte size when a technical render is promoted. |
| `src/render/storyboard-renderer-service.ts` | Carries the stable promoted-output evidence through renderer service results without making quality claims. |
| `src/workspace/workspace-service.ts` | Registers the new representative-sample and quality artifact categories in the project workspace boundary. |
| `src/index.ts` | Root-exports the new quality, workflow, command, analyzer, and sample contracts for consumers. |
| `.codex/skills/video-render-package/scripts/finalize-manifest.ts` | Finalizes producer drafts with deterministic structured quality-review declarations while retaining package closure and idempotency checks. |
| `.codex/skills/video-render-package/SKILL.md` | Requires newly authored packages to supply the quality-review evidence consumed by this workflow. |
| `scripts/prepare-representative-sample-inputs.ts` | Builds the pinned sample's canonical project inputs and evidence before package finalization. |
| `scripts/run-representative-sample.ts` | Starts normal production dependencies and invokes the public sample command from `npm run sample:production`. |
| `Projects/path-of-exile-2-representative-sample/project.json` | Declares the dedicated short sample project without changing the full-length Path of Exile project. |
| `Projects/path-of-exile-2-representative-sample/artifacts/representative-sample/profile.json` | Stores the validated 24.8-second acceptance profile and its required scene roles and review points. |
| `Projects/path-of-exile-2-representative-sample/render-package/manifest.json` | Seals the exact sample package, members, quality declarations, upstream identities, and attribution evidence used by the real gate. |
| `Projects/path-of-exile-2-representative-sample/render-package/index.html` | Implements the three-scene HyperFrames sample composition. |
| `Projects/path-of-exile-2-representative-sample/assets/asset-registry.json` | Records source, content identity, and attribution for the sample's frozen media. |
| `Projects/path-of-exile-2-representative-sample/frame.md` | Records the sample's visual design contract. |
| `docs/production-workflow-quality.md` | Explains prerequisites, thresholds, operator controls, report interpretation, baseline successors, warnings, history, and sample commands. |
| `package.json` | Adds the public sample runner and opt-in real production gate commands. |

## How It Fits Together

```text
Render / Outputs UI or sample command
        ↓ exact displayed IDs and hashes
ProductionWorkflowService
   ├─ package handoff → import → exact approval
   ├─ renderer → immutable technical MP4 identity
   └─ quality service → analyzers → report + frame evidence
                                      ↓
                           explicit baseline and review
                                      ↓
                   technical-render → review-candidate → publish-candidate
```

Normal startup supplies every domain service to the facade; the facade keeps their resources independent and delegates mutations without copying their rules. Quality work persists an assessment before scheduling it, revalidates inputs before publishing, and writes immutable evidence before moving the active pointer.

Missing tools, package declarations, or current inputs produce typed blocked/unavailable results with recovery guidance. Analyzer failure or concurrent identity drift marks the assessment failed or stale while preserving the previous report and technical output. Baseline or review submissions with replaced hashes are refused, and only a complete accepted decision over the exact current evidence yields `publish-candidate`.

## Entry Points

- `src/production-workflow/production-workflow-service.ts :: createProductionWorkflowService` — start here for the operator-facing read model and all delegated mutations.
- `src/quality/production-quality-runtime.ts :: createProductionQualityRuntime` — start here to see how real project evidence, tools, persistence, and analyzers are connected.
- `src/entrypoint/representative-sample-command.ts :: runRepresentativeSampleCommand` — start here for the complete production-path acceptance sequence.

## Key Decisions in Plain Language

- **What:** Technical render, review candidate, and publish candidate are separate, hash-bound states. **Why:** A readable MP4, an automated pass, and a human publication decision are different kinds of evidence.
- **What:** Reports, frames, baselines, and decisions are immutable, while active pointers are written last. **Why:** Failures, restarts, and changed inputs must preserve usable prior evidence and an auditable history.
- **What:** The workflow facade returns each resource independently and leaves validation with its domain service. **Why:** A missing handoff or failed assessment must not hide an existing package, output, report, or review history.
- **What:** Version 1 uses local FFmpeg/FFprobe checks and code-owned thresholds, including 5% caption insets. **Why:** Reports remain reproducible and self-describing without a cloud analyzer, credential, or inferred caption-layout pass.
- **What:** The representative sample is a dedicated short project that runs through production boundaries. **Why:** It proves the real workflow without weakening or replacing the existing full-length project's canonical timeline.

## What This Slice Does NOT Own

- Does not launch, run, or supervise Codex, Claude, or another agent; package authoring remains an external invocation of the repo-versioned `video-render-package` skill.
- Does not implement the deferred research/script/storyboard handoff UI; that remains owned by `wire-agent-handoff-local-shell`.
- Does not rewrite creative compositions, replace HyperFrames, or mutate an approved render package during assessment.
- Does not make legal-clearance or subjective editorial-merit decisions; rights uncertainty stays visible for human disposition.
- Does not require music, SFX, cloud analyzers, perceptual ML, browser screenshot services, or pixel-identical MP4 output across machines.
- Does not replace the full-length Path of Exile production project with the representative sample.

## How to Verify

```bash
npm run test:sample:production
```
