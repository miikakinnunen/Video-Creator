## Context

This repository is at the planning/OpenSpec stage for a local-first news-to-video creator. The first implementation slice must create the state contract that later frontend, backend, skill handoff, approval, narration, and render modules can trust.

The project workspace module owns local file persistence for one video project per folder. Its callers need stable identifiers and typed operations rather than knowledge of the exact folder layout. The implementation should be TypeScript-first so future Vite, React, Fastify, and skill-handoff code can share schemas and validation logic.

The main stakeholders are the local creator/operator, who needs resumable and recoverable projects, and future implementation slices, which need a predictable manifest for stage readiness, artifact versions, approvals, stale downstream work, and external file changes.

## Goals / Non-Goals

**Goals:**

- Define a versioned manifest schema for local video projects.
- Create, discover, load, validate, and update isolated project folders under a configured workspace root.
- Persist stage state, artifact references, approval references, timestamps, version counters, and content hashes.
- Detect manifest or artifact file changes after load and report conflicts while preserving the last valid loaded state.
- Mark downstream stages stale when upstream artifact versions or hashes change.
- Provide guided recovery primitives for missing or corrupted metadata: backup import and repaired-copy creation.
- Expose a minimal testable module or CLI entry point for create/load/discover/validate/update flows.

**Non-Goals:**

- Source discovery, scraping, asset capture, provider configuration, AI artifact generation, narration, rendering, and full browser UI.
- Full approval workflow decisions or gate enforcement beyond storing approval references tied to artifact version/hash.
- Legal or rights judgment.
- Multi-user locking or cloud synchronization.

## Decisions

### Use JSON manifests with TypeScript schema validation

The manifest will be stored as a human-inspectable JSON file in each project folder and validated with shared TypeScript schemas. JSON is easy for agents, tests, the frontend, and backend APIs to inspect without extra tooling.

Alternative considered: YAML for readability. JSON is a better fit for strict schema validation, hash-stable serialization, and direct frontend/backend consumption.

### Keep the public API layout-independent

Callers will use project IDs, stage IDs, artifact IDs, and approval IDs through a workspace service instead of composing paths themselves. The module can still expose file paths in returned references when useful for inspection.

Alternative considered: Let callers write manifest fields directly. That would make later stale detection, hash updates, and recovery behavior too easy to bypass.

### Treat loaded project state as a validated snapshot

Loading a project returns the last valid manifest snapshot plus validation metadata. If the manifest later changes externally or becomes unreadable, conflict detection reports the issue without mutating the in-memory valid snapshot.

Alternative considered: Always reload from disk and fail hard on invalid metadata. That would make external IDE edits and partial skill output writes too disruptive for the local workflow.

### Use monotonic artifact versions plus content hashes

Artifact registration records both a module-controlled version and a content hash of the referenced artifact where possible. Version changes make user-facing history simple; hashes let approvals and stale checks detect meaningful external edits.

Alternative considered: Hash-only tracking. Hashes are accurate but not ergonomic for UI and approval references.

### Model stages as explicit status records

Each stage has a status, timestamps, issue metadata, stale state, and references to related artifacts and approvals. This supports project reopening at the last valid stage and gives later UI/backend slices a stable stage surface.

Alternative considered: Infer stage readiness from files. File existence alone cannot distinguish draft, approved, stale, blocked, failed, or manually overridden states.

### Recovery writes new safe metadata before replacing existing state

Repair and backup import operations write validated repaired metadata and preserve the broken file as a backup before replacing active metadata. Repaired-copy creation creates a sibling project folder with fresh metadata and copied known-good artifacts.

Alternative considered: Edit corrupted manifests in place. In-place repair is risky when the operator may need to inspect or recover the original file.

## Risks / Trade-offs

- Schema evolves too early → Keep `schemaVersion` explicit and provide migration hooks even if only version `1` exists initially.
- Hashing large future artifacts is slow → Hash referenced metadata and small JSON artifacts now; add streaming hash support before large media registration becomes common.
- File conflict detection can produce noisy warnings → Compare last-known manifest hash and artifact hashes, and report structured conflict causes rather than generic reload failures.
- Recovery behavior can become too broad → Limit this slice to manifest backups, import validation, and repaired-copy creation; deeper stage-specific recovery belongs to later modules.
- Public API may miss future stage details → Use typed extension fields for warnings/issues while keeping core fields stable and tested.

## Migration Plan

This is the first project-state implementation, so no existing project data needs migration. Add version `1` manifest support with a schema-version guard and tests that reject unsupported future versions with guided repair/import-copy options.
