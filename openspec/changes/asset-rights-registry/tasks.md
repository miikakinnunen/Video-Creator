<!-- PHASE-PLAN sections=7 tasks=28 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Registry foundation (Sections 1–2 · medium · 6 tasks)
  · Section 1: Asset Data Contract (3 tasks, medium)
  · Section 2: Registry Service Foundation (3 tasks, medium)

Phase 2 — Registration and metadata mutations (Sections 3–4 · heavy · 8 tasks)
  · Section 3: Asset Registration (4 tasks, heavy)
  · Section 4: Metadata and Rights Updates (4 tasks, medium)

Phase 3 — Warnings and read contracts (Sections 5–6 · heavy · 8 tasks)
  · Section 5: Official-Source Sensitivity and Warnings (4 tasks, heavy)
  · Section 6: Usage Checks and Attribution Reads (4 tasks, medium)

Phase 4 — Entrypoint and verification (Sections 7–7 · medium · 6 tasks)
  · Section 7: Entrypoint, Exports, and Verification (6 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Strong cohesion, but the service foundation is a useful handoff because later behavior depends on stable persistence and validation contracts.
- Phase 2 → Phase 3: Moderate cohesion; registration and metadata updates establish records, while warnings and reads consume those records through separate behavior.
- Phase 3 → Phase 4: Weak cohesion; command wiring, exports, integration tests, and suite verification are best handled after the domain behavior is complete.

Why not an even split:
- The sections have different dependency weight, so keeping data/service foundations together and warning/read behavior together gives cleaner TDD context than dividing by task count alone.
<!-- END-PHASE-PLAN -->

## 1. Asset Data Contract

- [ ] 1.1 Add asset record, asset registry, asset reference, asset type, rights status, approval status, warning, and usage check result types under a new `src/assets` module
- [ ] 1.2 Add runtime validation, deterministic serialization, and hashing helpers for the project-local asset registry artifact
- [ ] 1.3 Add asset registry fixtures and temp workspace helpers for deterministic tests

## 2. Registry Service Foundation

- [ ] 2.1 Create an `AssetRightsRegistryService` factory with injectable ID, clock, workspace, and file-reference dependencies
- [ ] 2.2 Persist and load a project-local `assets/asset-registry.json` artifact and register it through the workspace manifest
- [ ] 2.3 Preserve existing registry state when registration, update, validation, or file-reference checks fail

## 3. Asset Registration

- [ ] 3.1 Write failing tests for registering screenshots, uploaded assets, source-page captures, generated visuals, stock/open-license media, user-provided clips, and official-source clips
- [ ] 3.2 Implement supported asset registration with stable IDs, project-local references, type-specific metadata, timestamps, rights status, approval status, and attribution fields
- [ ] 3.3 Write failing tests for unsupported asset types, missing required references, and source-page capture source references
- [ ] 3.4 Implement registration validation and source-reference preservation without mutating the previous registry on failure

## 4. Metadata and Rights Updates

- [ ] 4.1 Write failing tests for rights status, rights notes, attribution, clip length, and approval status updates preserving unrelated fields
- [ ] 4.2 Implement asset metadata and rights update operations with updated timestamps and stable persisted output
- [ ] 4.3 Write failing tests for invalid rights status, invalid approval status, invalid clip length, and unknown asset IDs
- [ ] 4.4 Implement structured update validation issues that preserve existing asset records

## 5. Official-Source Sensitivity and Warnings

- [ ] 5.1 Write failing tests for unlicensed official-source clips producing rights-sensitive warnings by default
- [ ] 5.2 Implement official-source clip sensitivity rules for clear license metadata, user-provided origin, and manual fair-use candidate approval
- [ ] 5.3 Write failing tests proving manual fair-use candidate approval records review state without clearing rights notes or implying legal judgment
- [ ] 5.4 Implement render-readiness warning generation for unclear rights, sensitive rights, unapproved assets, and missing references

## 6. Usage Checks and Attribution Reads

- [ ] 6.1 Write failing tests for usage checks that distinguish blocking missing assets from non-blocking rights warnings
- [ ] 6.2 Implement usage check results with blocking issue and warning arrays keyed by asset ID and warning code
- [ ] 6.3 Write failing tests for attribution reads returning source references, attribution text, URLs, license fields, and rights notes
- [ ] 6.4 Implement stable attribution and render-readiness read operations for later frontend and renderer callers

## 7. Entrypoint, Exports, and Verification

- [ ] 7.1 Add a minimal asset command entrypoint covering register, update metadata, update rights, read attribution, check usage, and read warnings operations
- [ ] 7.2 Export asset service, asset command, registry serialization helpers, and public asset types from `src/index.ts`
- [ ] 7.3 Add integration-style entrypoint tests proving registry operations work without browser UI, network, or external media dependencies
- [ ] 7.4 Run the asset registry test suite
- [ ] 7.5 Run the full project test suite
- [ ] 7.6 Run TypeScript build checks
