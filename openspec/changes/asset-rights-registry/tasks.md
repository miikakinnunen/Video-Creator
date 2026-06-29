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

- [x] 1.1 Add asset record, asset registry, asset reference, asset type, rights status, approval status, warning, and usage check result types under a new `src/assets` module
- [x] 1.2 Add runtime validation, deterministic serialization, and hashing helpers for the project-local asset registry artifact
- [x] 1.3 Add asset registry fixtures and temp workspace helpers for deterministic tests

## 2. Registry Service Foundation

- [x] 2.1 Create an `AssetRightsRegistryService` factory with injectable ID, clock, workspace, and file-reference dependencies
- [x] 2.2 Persist and load a project-local `assets/asset-registry.json` artifact and register it through the workspace manifest
- [x] 2.3 Preserve existing registry state when registration, update, validation, or file-reference checks fail
<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 84 tests passing · build clean · branch: 04-asset-rights-registry
**Build check:** npm run build
**Test directory:** tests/04_asset-rights-registry/

**Decisions carried forward:**
- src/assets/index.ts: `AssetType` values are exactly `"screenshot"`, `"uploaded-asset"`, `"source-page-capture"`, `"generated-visual"`, `"stock-open-license-media"`, `"user-provided-clip"`, and `"official-source-clip"` — src/assets/index.ts:11.
- src/assets/index.ts: `RightsStatus` values are exactly `"unknown"`, `"unclear"`, `"licensed"`, `"user-provided"`, and `"rights-sensitive"` — src/assets/index.ts:22.
- src/assets/index.ts: `ApprovalStatus` values are exactly `"needs-review"`, `"approved"`, and `"manual-fair-use-candidate"` — src/assets/index.ts:25.
- src/assets/index.ts: `WarningCode` values are exactly `"rights-unclear"`, `"rights-sensitive"`, `"unapproved"`, and `"missing-reference"`; `BlockingIssueCode` is exactly `"missing-asset"` — src/assets/index.ts:28 and src/assets/index.ts:31.
- src/assets/index.ts: registry schema field names include `schemaVersion`, `projectId`, `assets`, `createdAt`, and `updatedAt`; asset record field names include `assetId`, `type`, `reference`, `sourceReference`, `attribution`, `rightsStatus`, `rightsNotes`, `approvalStatus`, `clipLengthSeconds`, `warnings`, `createdAt`, and `updatedAt` — src/assets/index.ts:102 and src/assets/index.ts:130.
- src/assets/asset-rights-registry-service.ts: registry artifact literals are path `"assets/asset-registry.json"`, artifact ID `"asset-registry"`, stage ID `"assets"`, and artifact type `"asset-registry"` — src/assets/asset-rights-registry-service.ts:212.
- src/assets/asset-rights-registry-service.ts: `EnsureAssetRegistryResult.status` values are `"ready"`, `"not-found"`, `"invalid"`, `"dependency-missing"`, and `"dependency-failed"` — src/assets/asset-rights-registry-service.ts:60.
- tests/04_asset-rights-registry/fixtures/asset-fixtures.ts: default fixture asset is a `"screenshot"` at `"assets/screenshots/asset-1.png"` with `rightsStatus: "unknown"` and `approvalStatus: "needs-review"` — tests/04_asset-rights-registry/fixtures/asset-fixtures.ts:20.

**Patterns established:**
- Public asset operations return structured result objects instead of throwing for expected workspace, validation, or dependency failures.
- Keep dependencies injected at the service boundary: `createId`, `now`, `workspace`, and `fileReferences`.
- Registry serialization is deterministic key-sorted JSON with a trailing newline, and hashes use the shared `hashText` helper.
- Registry creation is transactional around workspace manifest registration: create the file so the workspace can hash it, then remove the newly created file again if registration fails.
- Later tests should reuse `tests/04_asset-rights-registry/` plus `createAssetRegistryFixture` and `createTempAssetProject` instead of creating a new test directory.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–4 — Asset Registration; Metadata and Rights Updates
**Resume:** Clear context → `/opsx:apply asset-rights-registry`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Asset Registration

- [x] 3.1 Write failing tests for registering screenshots, uploaded assets, source-page captures, generated visuals, stock/open-license media, user-provided clips, and official-source clips
- [x] 3.2 Implement supported asset registration with stable IDs, project-local references, type-specific metadata, timestamps, rights status, approval status, and attribution fields
- [x] 3.3 Write failing tests for unsupported asset types, missing required references, and source-page capture source references
- [x] 3.4 Implement registration validation and source-reference preservation without mutating the previous registry on failure

## 4. Metadata and Rights Updates

- [x] 4.1 Write failing tests for rights status, rights notes, attribution, clip length, and approval status updates preserving unrelated fields
- [x] 4.2 Implement asset metadata and rights update operations with updated timestamps and stable persisted output
- [x] 4.3 Write failing tests for invalid rights status, invalid approval status, invalid clip length, and unknown asset IDs
- [x] 4.4 Implement structured update validation issues that preserve existing asset records
<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 3–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 88 tests passing · build clean · branch: 04-asset-rights-registry
**Build check:** npm run build
**Test directory:** tests/04_asset-rights-registry/

**Decisions carried forward:**
- src/assets/asset-rights-registry-service.ts: `AssetValidationIssue.code` values are exactly `"unsupported-asset-type"`, `"invalid-reference"`, `"missing-reference"`, `"missing-source-reference"`, `"invalid-rights-status"`, `"invalid-approval-status"`, `"invalid-clip-length"`, and `"unknown-asset"` — src/assets/asset-rights-registry-service.ts:111.
- src/assets/asset-rights-registry-service.ts: `RegisterAssetResult.status` values are `"registered"` plus inherited ensure-registry statuses `"ready"`, `"not-found"`, `"invalid"`, `"dependency-missing"`, and `"dependency-failed"`; registration validation failures also use `"invalid"` with `AssetValidationIssue[]` — src/assets/asset-rights-registry-service.ts:125 and src/assets/asset-rights-registry-service.ts:169.
- src/assets/asset-rights-registry-service.ts: `UpdateAssetResult.status` values are `"updated"` plus inherited ensure-registry statuses `"ready"`, `"not-found"`, `"invalid"`, `"dependency-missing"`, and `"dependency-failed"`; update validation failures also use `"invalid"` with `AssetValidationIssue[]` — src/assets/asset-rights-registry-service.ts:143 and src/assets/asset-rights-registry-service.ts:169.
- src/assets/asset-rights-registry-service.ts: registration defaults omitted `rightsStatus` to `"unknown"`, omitted `approvalStatus` to `"needs-review"`, and new asset `warnings` to `[]` — src/assets/asset-rights-registry-service.ts:428, src/assets/asset-rights-registry-service.ts:430, and src/assets/asset-rights-registry-service.ts:432.
- src/assets/asset-rights-registry-service.ts: `source-page-capture` registration requires `sourceReference` presence and returns `missing-source-reference` when absent — src/assets/asset-rights-registry-service.ts:483.
- src/assets/asset-rights-registry-service.ts: `registerAsset` validates project-local reference existence through injected `fileReferences.exists({ projectPath, path })` before writing the registry — src/assets/asset-rights-registry-service.ts:475.
- src/assets/asset-rights-registry-service.ts: `updateAssetMetadata` owns `clipLengthSeconds`; `updateRights` owns `rightsStatus`, `rightsNotes`, `attribution`, and `approvalStatus` — src/assets/asset-rights-registry-service.ts:521 and src/assets/asset-rights-registry-service.ts:546.

**Patterns established:**
- Registration and update operations call `ensureAssetRegistry` first, then validate, then clone the registry/asset into a new persisted value only after validation succeeds.
- Invalid registration and update operations return structured `AssetValidationIssue[]` and preserve the previous registry file.
- Updates preserve unrelated asset fields by spreading the existing asset and replacing only fields supplied to the operation.
- Tests continue to live under `tests/04_asset-rights-registry/`; Phase 2 added `asset-registration.test.ts` and `asset-metadata-updates.test.ts`.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 5–6 — Official-Source Sensitivity and Warnings; Usage Checks and Attribution Reads
**Resume:** Clear context → `/opsx:apply asset-rights-registry`
<!-- END-PHASE-HANDOFF:2 -->

## 5. Official-Source Sensitivity and Warnings

- [x] 5.1 Write failing tests for unlicensed official-source clips producing rights-sensitive warnings by default
- [x] 5.2 Implement official-source clip sensitivity rules for clear license metadata, user-provided origin, and manual fair-use candidate approval
- [x] 5.3 Write failing tests proving manual fair-use candidate approval records review state without clearing rights notes or implying legal judgment
- [x] 5.4 Implement render-readiness warning generation for unclear rights, sensitive rights, unapproved assets, and missing references

## 6. Usage Checks and Attribution Reads

- [x] 6.1 Write failing tests for usage checks that distinguish blocking missing assets from non-blocking rights warnings
- [x] 6.2 Implement usage check results with blocking issue and warning arrays keyed by asset ID and warning code
- [x] 6.3 Write failing tests for attribution reads returning source references, attribution text, URLs, license fields, and rights notes
- [x] 6.4 Implement stable attribution and render-readiness read operations for later frontend and renderer callers
<!-- PHASE-HANDOFF:3 -->
### ↳ Phase 3 Handoff — Sections 5–6 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 96 tests passing · build clean · branch: 04-asset-rights-registry
**Build check:** npm run build
**Test directory:** tests/04_asset-rights-registry/

**Decisions carried forward:**
- src/assets/asset-rights-registry-service.ts: `ReadAssetWarningsResult.status` values are `"read"` plus inherited ensure-registry statuses `"ready"`, `"not-found"`, `"invalid"`, `"dependency-missing"`, and `"dependency-failed"` — src/assets/asset-rights-registry-service.ts:145 and src/assets/asset-rights-registry-service.ts:233.
- src/assets/asset-rights-registry-service.ts: `CheckAssetUsageResult.status` values are `"checked"` plus inherited ensure-registry statuses `"ready"`, `"not-found"`, `"invalid"`, `"dependency-missing"`, and `"dependency-failed"` — src/assets/asset-rights-registry-service.ts:160 and src/assets/asset-rights-registry-service.ts:233.
- src/assets/asset-rights-registry-service.ts: `ReadAssetAttributionResult.status` values are `"read"`, `"invalid"`, plus inherited ensure-registry statuses `"ready"`, `"not-found"`, `"dependency-missing"`, and `"dependency-failed"`; the `"invalid"` case can carry `AssetValidationIssue[]` for unknown assets or registry parse issue strings from ensure — src/assets/asset-rights-registry-service.ts:126 and src/assets/asset-rights-registry-service.ts:233.
- src/assets/asset-rights-registry-service.ts: `AssetAttributionRead` field names are exactly `assetId`, `assetType`, `sourceReference`, `attribution`, and `rightsNotes` — src/assets/asset-rights-registry-service.ts:108.
- src/assets/asset-rights-registry-service.ts: `CheckAssetUsageInput` field names are exactly `projectId` and `requiredAssetIds`; duplicate `requiredAssetIds` are deduplicated before creating blocking issues or filtering warnings — src/assets/asset-rights-registry-service.ts:154 and src/assets/asset-rights-registry-service.ts:656.
- src/assets/asset-rights-registry-service.ts: `readWarnings` success returns `{ status: "read", warnings }`; `checkUsage` success returns `{ status: "checked", result: { blockingIssues, warnings } }`; `readAttribution` success returns `{ status: "read", attribution }` — src/assets/asset-rights-registry-service.ts:641, src/assets/asset-rights-registry-service.ts:662, and src/assets/asset-rights-registry-service.ts:704.
- src/assets/asset-rights-registry-service.ts: official-source clips produce the default `"rights-sensitive"` warning unless `rightsStatus` is `"licensed"` or `"user-provided"`, `approvalStatus` is `"manual-fair-use-candidate"`, or attribution has `license`/`licenseUrl` — src/assets/asset-rights-registry-service.ts:776 and src/assets/asset-rights-registry-service.ts:798.
- src/assets/asset-rights-registry-service.ts: render-readiness warning generation emits persisted `asset.warnings` first, then generated warnings for `"rights-unclear"`, `"rights-sensitive"`, `"unapproved"`, and `"missing-reference"` conditions; missing-reference checks call injected `fileReferences.exists({ projectPath, path })` — src/assets/asset-rights-registry-service.ts:727, src/assets/asset-rights-registry-service.ts:738, src/assets/asset-rights-registry-service.ts:745, src/assets/asset-rights-registry-service.ts:754, and src/assets/asset-rights-registry-service.ts:763.
- src/assets/asset-rights-registry-service.ts: `checkUsage` reports absent required asset IDs as blocking issues with code `"missing-asset"` and filters non-blocking warnings to requested registered asset IDs — src/assets/asset-rights-registry-service.ts:658 and src/assets/asset-rights-registry-service.ts:665.

**Patterns established:**
- Read operations call `ensureAssetRegistry` first and return structured result objects instead of throwing for expected registry, workspace, or unknown-asset conditions.
- Phase 3 read operations are non-mutating: they do not persist generated warnings back into `assets/asset-registry.json`.
- Manual fair-use candidate approval suppresses rights-unclear/rights-sensitive warnings without changing `rightsStatus` or clearing `rightsNotes`; it records review state, not a legal decision.
- Later tests should continue using `tests/04_asset-rights-registry/`; Phase 3 added `asset-warnings.test.ts`, `asset-usage.test.ts`, and `asset-attribution.test.ts`.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 7–7 — Entrypoint, Exports, and Verification
**Resume:** Clear context → `/opsx:apply asset-rights-registry`
<!-- END-PHASE-HANDOFF:3 -->

## 7. Entrypoint, Exports, and Verification

- [ ] 7.1 Add a minimal asset command entrypoint covering register, update metadata, update rights, read attribution, check usage, and read warnings operations
- [ ] 7.2 Export asset service, asset command, registry serialization helpers, and public asset types from `src/index.ts`
- [ ] 7.3 Add integration-style entrypoint tests proving registry operations work without browser UI, network, or external media dependencies
- [ ] 7.4 Run the asset registry test suite
- [ ] 7.5 Run the full project test suite
- [ ] 7.6 Run TypeScript build checks
