# Integration Closure Ledger
> Maintained by apply runs. Project ledger: [active index](../../../planning/integration-ledger.md); [archive](../../../planning/integration-ledger-closed.md).
> All six change obligations were verified in the final integration audit. Current caption/numeric/readiness baseline proof and this change’s runtime verification remain individually traceable.

<a id="icl-1"></a>
#### ICL-1: Acoustic references and contextual cut evidence must share versioned authority

Status: Closed
Project row: PIL-45
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- User disposition after task 3.5 is **revise**, approved 2026-11-08. Original automatic recovery remains unproven; retain its conservative proof. Tasks **4.0–4.5/6.3** must deliver automatic-first verification, distinct eligible human speech-edge judgment for missing model proof, and unchanged-audio omitted-pause completion with hard guards and actual-audio negatives. No automatic family is enabled. [Current recovery policy](recovery-policy-revision.md).
- Use one model-compatible reference policy for construction/validation/cache identity, preserve caption spelling/native source support, and enable contextual cut acceptance only with evaluated endpoint/PCM/crop/ambiguity safeguards. Owner: Tasks 1.1–3.5 and 6.3.
- Start from current acoustic schema 2/algorithm 3 and pacing schema/algorithm 3, including the 500 ms outgoing-tail limit; version changed semantics relative to current source, not the October snapshot. Preserve shared numeric plans, original measured groups and existing strict PCM checks.
Verification:
- The final audit verifies shared reference identity, independent native guards, pinned measurement, exact reviewed playback and zero-frame omission on the bound original source. Automatic contextual qualification remains empty. [Task 6.4 audit](evidence/final-audit.md#ledger-dispositions).

Historical verification before Task 6.4:
- Task 6.3 proves the original transition is review-eligible with missing model proof and independently generates a source-bound zero-frame omission with exact PCM retention. The operator heard both words intact in the proposed preview. The confirmed successor was ready with exact preview/production PCM equality. The full-suite rerun and post-suite build passed. Final closure remains with 6.4. [Actual-audio evidence](evidence/phase-3.md#task-63).
- Task 6.2 verifies all three outcomes in one real rendered package with exact native sample retention and controlled acoustic observations. Actual speech and listening acceptance remain 6.3. [Task 6.2 proof](evidence/phase-3.md#task-62).
- Task 4.5 verifies absence of native quiet or current confirmation can preserve unchanged playback, while invalid media, setup and authority still block. Actual listening and real-audio negative acceptance remain 6.3. [Omission proof](evidence/phase-2.md#task-45-runtime-verification).
- Task 4.4 verifies current saved review consumption with independent native and source validation, including pause-only retuning. Actual listening acceptance remains 6.3. [Executed proof](evidence/phase-2.md#task-44-completion).
- Task 4.1 verifies eligible native review candidates with honest missing model proof and retained crop/speech/numeric/order guards; automatic qualification is unchanged and actual listening acceptance remains 6.3. [Executed proof](evidence/phase-2.md#task-41-completion).
- Task 4.0 verifies revised 4/5 policy and distinct human authority with literal legacy readers; automatic qualification and native/runtime eligibility remain unchanged, owned by 4.1–4.5/6.3. [Executed proof](evidence/phase-2.md#task-40-completion).
- Task 3.5: Original scene-1 → scene-2 inputs/current ownership recovered; one real worker/two crops and actual native-run public replay reproduce incoming lexical/missing-endpoint rejection. Numeric quiet guards alone do not establish recovery; outcome **inconclusive**, labels/qualified endpoint-anchor proof missing. [Feasibility report](evidence/feasibility-report.md); [executed task proof](evidence/phase-2.md#task-35-completion).
- Task 3.4 verifies the real pinned TS provider/Python/ONNX/FFmpeg path, audited supports, independently restarted current cache reuse/drift rejection and unchanged readable legacy history. Zero new contextual families qualify; reviewed runtime and actual cuts/listening remain 4.1–4.4/6.3. [Task 3.4 proof](evidence/phase-2.md#task-34-completion).
- Task 3.3 consumes the fail-closed contextual policy, mandatory staged observations and current strict/native guards with exact side/cause diagnostics; 1,348 focused tests and build pass. No new automatic family or review eligibility is granted. Current source/PCM candidate adapters and reviewed publication remain 4.1–4.4; actual pinned-worker/listening proof remains 3.4/6.3. [Task 3.3 proof](evidence/phase-2.md#task-33-completion).
- Task 3.2 worker original/intersected support and source-bound audit validation pass public RED→GREEN: 148 focused TypeScript and 10 Python tests plus build. Historical unaudited evidence retains its contract; staged mandatory observations/new acceptance consumers and real-model proof remain 3.3/3.4/6.3. [Native support proof](evidence/phase-2.md#task-32-completion).
- Task 3.1 shared complete-unit encoder and current marked-word producer/scene/cache consumers pass public RED→GREEN, 297 focused tests, 3,467 full-suite tests and TypeScript build; historical output bytes remain unchanged. Actual model/native-support/cut proof remains 3.2–3.4/6.3. [Task proof](evidence/phase-2.md#task-31-completion).
- Portable current evidence/history compatibility and stale/unsupported/revoked rejection pass public RED→GREEN; source/PCM eligibility and real storage/readiness remain tasks 3–4/6. [Task 2.3 proof](evidence/phase-1.md#task-23).
- Staged evidence/pacing/source/diagnostic declarations type-check; runtime acceptance and wiring remain later owners. [Task 2.1 contract proof](evidence/phase-1.md#task-21).
- Planned, not executed for this proposal: encoded-reference/evidence/cache tests, native-frame overlap tests and labeled actual-audio safe/unsafe boundary evaluation with durable acceptance table.
- Phase 1 evaluation executed: portable encoding/native-join/interior-confidence characterization and eight actual-audio cases establish the baseline and a review-only contextual policy with no newly qualified automatic family. No runtime acceptance/closure is claimed; tasks 2–4 and 6 retain their owners. [Policy and proof](evidence/phase-1.md#task-13).

<a id="icl-2"></a>
#### ICL-2: Boundary review must be reachable and source-bound across service storage and consumers

Status: Closed
Project row: PIL-46
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- The approved recovery revision supplies the disposition and the executed runtime proof confirms reachability. Tasks **4.0–4.5/6.2–6.4** own revised version-aware contracts, original/proposed previews, explicit listening/revocation/CAS authority, default public wiring, reviewed generation and typed no-pause fallback through worker-safe readiness/package/render validation. Hard prerequisite failures cannot become omissions. [Current recovery policy](recovery-policy-revision.md).
- Wire read/confirm/revoke and contained bounded preview through public service/command/default startup/HTTP/client; validate eligible candidates, binding/revision races, history/restart and reviewed-decision freshness before coordinated timeline/media/caption publication. Owner: Tasks 2.1–2.3, 4.1–4.4 and 6.2–6.4.
- Extend worker-safe read-only timeline/review readers and current actual-document freshness through direct/combined/narrow readiness, two fresh passes/final barriers and independent enqueue/pre-command validation. No acoustic inference, review write, recovery lease or completed authority cache in inspection. Retain 60-second renderer/worker/workflow reads, five-second discovery and cleanup/admission; new explicit preview/model operations own separate process policies. Tasks 4.3/4.4/6.2/6.4.
Verification:
- The final audit verifies bounded default review routes and commands, actual-byte save/revoke and launch barriers, coordinated publication, mixed package/render and immutable old packages. [Task 6.4 audit](evidence/final-audit.md#ledger-dispositions).

Historical verification before Task 6.4:
- Task 6.3 verifies real pinned-provider previews and omission readiness with the original source, plus repeated mixed render on controlled inputs. The authorized review saved and survived restart, then explicit generation applied the exact decision with sample retention. Final closure remains pending. [Actual-audio evidence](evidence/phase-3.md#task-63).
- Task 6.2 verifies mixed-outcome package and render, source/review invalidation, independent enqueue and launch, and explicit omitted-pause regeneration after revocation. Actual listening and final integration audit remain 6.3–6.4. [Task 6.2 proof](evidence/phase-3.md#task-62).
- Task 4.5 verifies a mixed automatic/omitted successor through default startup, byte-identical active state after failed explicit placement, package approval and independent worker readiness after restart. Actual end-to-end acceptance remains 6.2–6.4. [Omission runtime proof](evidence/phase-2.md#task-45-runtime-verification).
- Task 4.4 verifies reviewed package import/approval, fresh worker readiness, independent enqueue and launch gates, and rollback after review or source changes during publication. Full regression and build passed. [Executed proof](evidence/phase-2.md#task-44-completion).
- Task 4.3 is complete at runtime-capability level: actual default service/command/HTTP/client preview-confirm-restart-revoke, socket cancellation/cleanup, independent worker saved-document reader, source/transport guards and full compatibility pass. Full suite: 3,685 passed / 8 existing skips; build passes. Current reviewed generation/freshness/launch and omission consumers remain 4.4–4.5, final acceptance 6.2–6.4; status stays In progress. [Executed completion proof](evidence/phase-2.md#task-43-completion).
- Resume investigation: 279 focused tests and both previously failing public tests pass in isolation; their full-suite causes remain unresolved. No test limits or product behavior changed. Task 4.3 still owns compatibility and real default/worker wiring; no clean full regression is claimed. [Current investigation](evidence/phase-2.md#task-43-resume-regression-investigation--2026-11-09); [original failures](evidence/phase-2.md#full-suite-final-result-at-usage-checkpoint).
- Task 4.3 source-adapter subsection verifies read-only current registration/source barriers before upstream preparation and preserves exact native/registration identities. Startup/provider construction and worker-safe saved-review wiring remain incomplete in 4.3; successors remain 4.4–4.5. [Subsection proof](evidence/phase-2.md#task-43-bounded-source-adapter-subsection).
- Task 4.3 partial: registered review routes, typed client/native WAV round trip and public command dispatch pass three public tests plus build. At that initial checkpoint, default startup/current-source and worker wiring was incomplete and the source-reader gap awaited user disposition. The user then approved the bounded source subsection above; default/worker wiring remains incomplete. [Checkpoint](evidence/phase-2.md#task-43-source-adapter-checkpoint).
- Task 4.2 verifies exact listening confirm/revoke, V2 immutable history, actual-byte CAS, competing writers, commit rollback and explicit restart recovery at the injected service/storage boundary. Default/transport/worker wiring remains 4.3, current successors 4.4–4.5 and final acceptance 6.2–6.4. [Executed proof](evidence/phase-2.md#task-42-completion).
- Task 4.1 verifies bound original/proposed native previews, exact sample retention, stale/race rejection and read-only preparation; persistence/default public wiring/current successors remain 4.2–4.5/6.2–6.4. [Executed proof](evidence/phase-2.md#task-41-completion).
- Task 4.0 verifies review-2 preview-pair/judgment/history readers and zero-cut-authority omission/pacing-5 extension contracts; runtime preview/storage/wiring/publication remain 4.1–4.5/6.2–6.4. [Executed proof](evidence/phase-2.md#task-40-completion).
- Historical task 3.5 checkpoint: investigation completed with an **inconclusive** report and a pending disposition at that time; the approved recovery revision above now owns that decision. Preview/persistence/UI alone did not supply missing model proof. [Feasibility report](evidence/feasibility-report.md); [executed task proof](evidence/phase-2.md#task-35-completion).
- Portable current evidence/history compatibility and stale/unsupported/revoked rejection pass public RED→GREEN; source/PCM eligibility and real storage/readiness remain tasks 3–4/6. [Task 2.3 proof](evidence/phase-1.md#task-23).
- Shared review/preview service, command, HTTP/client declarations type-check; runtime registration/storage/currentness remain tasks 4.1–4.4/6. [Contract proof](evidence/phase-1.md#task-22).
- Planned, not executed for this proposal: real-route review/preview tests, containment/stale/revision/fault/restart tests, current/revoked decision timeline and immutable-package integration tests.

<a id="icl-3"></a>
#### ICL-3: Acoustic runtime and preview dependencies need reproducible setup and actionable failures

Status: Closed
Project row: PIL-47
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Document and verify pinned Python/ONNX/model/runtime/FFmpeg prerequisites, model cache selection, NARRATION_PYTHON override, native preview and writable review storage; first-use checks distinguish missing/invalid assets and never download implicitly. Owner: Tasks 3.4, 4.1 and 6.1.
- Keep 60-second read inspections separate from explicit acoustic-generation/preview execution limits; cancellation must settle owned children and admission without silently changing the existing pinned runtime or adding operator configuration.
Verification:
- Task 6.1 verified fresh-cache and offline setup, real pinned inference/cache reuse, missing and invalid dependencies, and preview/review permission failures with guidance and preserved history. [Executed setup proof](evidence/phase-3.md#task-61). The registered runtime cancellation and cleanup proof remains in [Task 4.3](evidence/phase-2.md#task-43-completion), and the installed runtime and identity checks in [Task 3.4](evidence/phase-2.md#task-34-completion).

<a id="icl-4"></a>
#### ICL-4: Narration UI must expose actionable boundary review without duplicate warning noise

Status: Closed
Project row: PIL-48
Source: [design](design.md) and [dependency/configuration audits](planning-audit.md)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Tasks **5.1–5.4/6.2–6.4** must present automatic success, optional eligible original/proposed listening confirmation, continue-without-added-pause and truthful omission notices independently of hard blockers; exact saved identity, navigation/accessibility and current successor/package guidance remain required. [Current recovery policy](recovery-policy-revision.md).
- Show exact boundary-side diagnostics, contained audio preview and explicit candidate confirmation/revocation in mounted Narration; separate deduplicated caption warnings and guard stale responses, keyboard/narrow presentation and current next-action state. Owner: Tasks 5.1–5.4 and 6.2–6.4.
- Preserve stale-script generation, `missing-timing` migration recovery and optional versus required pronunciation labels; boundary save acknowledgment must survive delayed/failed refresh while exact project/boundary/source/revision guards prevent obsolete eligibility. Preserve combined single-inspection Render/Outputs and narrow package refresh. Tasks 5.3/5.4/6.2.
Verification:
- The final audit verifies mounted optional review, exact saved revision, truthful silence and omission guidance, keyboard/narrow access and current successor/package progression. [Task 6.4 audit](evidence/final-audit.md#ledger-dispositions).

Historical verification before Task 6.4:
- Task 6.3 passes the narrow Chrome workflow after waiting for the reopened review response. The operator found the original-audio candidate acceptable by listening. The authorized save and explicit regeneration passed through the default runtime. [Verification](evidence/phase-3.md#task-63).
- Task 6.2 verifies positive direct, combined and narrow preflight after restart, with review/source blockers and frozen package preservation. Listening and final integration acceptance remain 6.3–6.4. [Task 6.2 proof](evidence/phase-3.md#task-62).
- Task 5.4 verifies original prerequisite recovery, validated cached timing migration, single combined Render/Outputs inspection, and package guidance from a verified omitted-pause successor. Chrome and the default restart/package smoke pass. Production acceptance remains 6.2–6.4. [Task proof](evidence/phase-3.md#task-54).
- Task 5.3 verifies exact saved revision feedback, narrow read-only retry, stale project/source/preview and revision guards, and keyboard playback/reload/explicit improvement of an omission through the real narrow Chrome workflow. Existing recovery actions, combined inspections and production acceptance remain 5.4 and 6.2–6.4. [Task proof](evidence/phase-3.md#task-53).
- Task 5.2 verifies distinct blocked, optional, omitted and caption-warning presentation, source-bound target/actual reporting, diagnostic identity deduplication and export history in mounted Narration and default startup after restart. Refresh ownership, browser accessibility and production acceptance remain with 5.3–5.4 and 6.2–6.4. [Task proof](evidence/phase-3.md#task-52).
- Task 5.1 verifies mounted optional review, source-bound original/proposed preview playback and confirmation, saved/revoked state, skip without writes, and default-runtime Narration projection after restart. Presentation, refresh races and production acceptance remain with 5.2–5.4/6.2–6.4. [Task 5.1 proof](evidence/phase-3.md#task-51).
- Task 3.3 supplies distinct source-bound lexical/endpoint/crop/native-cut diagnostics with exact affected owners and bounded noise handling. Mounted presentation, deduplication and review controls remain 5.1–5.4; this is diagnostic producer proof only. [Task 3.3 proof](evidence/phase-2.md#task-33-completion).
- Remaining: production acceptance through actual source and rendering in 6.2–6.4. Setup acceptance in 6.1 is tracked by ICL-3.

<a id="icl-5"></a>
#### ICL-5: Consume corrected effective words without inventing acoustic authority

Status: Closed
Project row: PIL-49
Source: [caption design](../archive/2026-10-26-improve-caption-boundary-reconciliation/design.md) and [planning audit](planning-audit.md#dependency-surface-audit)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Tasks **4.0/4.4/4.5/6.2** must carry unchanged original/corrected/numeric identities into automatic, human-reviewed and omitted-pause media/caption/timeline/package successors. Review is distinct human authority; omitted outcomes invent neither speech endpoints nor safe silence. Actual source/review-document currentness and exact sample preservation remain mandatory. [Current recovery policy](recovery-policy-revision.md).
- Consume the existing versioned effective-word result, support explicit refresh/version compatibility from the caption change and prove corrected script words reach acoustic encoding, review, paced exports and package readiness without edits to the project script. Owner: Tasks 2.1, 3.1, 4.4 and 6.2.
- Consume current reconciliation schema 3/algorithm 4 and numeric original-support authority, plus worker-scoped read preparation with fresh document/source validation; verify confirmation/revocation invalidates timeline/package/render eligibility without mutating frozen packages or reintroducing repeated validation graphs.
Verification:
- Task 6.2 verifies legacy replay and cached current reconciliation, corrected JSON/SRT/VTT exports, exact PCM retention, all three outcomes in an actual mixed render and stale authority at independent launch. Production caption-consumer closure is verified. [Task 6.2 proof](evidence/phase-3.md#task-62).
- Tasks 4.4 and 4.5 verify current reviewed and omitted successors, including original endpoints, mapped captions and frozen-package validation on controlled media. Actual corrected-caption render remains 6.2. [Reviewed proof](evidence/phase-2.md#task-44-completion). [Omission proof](evidence/phase-2.md#task-45-runtime-verification).
- Task 4.1 independently resolves complete original/numeric groups from injected current production inputs and binds native source/raw/reconciliation identities. [Executed proof](evidence/phase-2.md#task-41-completion).
- Task 4.0 carries unchanged source/numeric/reconciliation identities into V2 binding and all three portable outcome contracts; real current successor/package consumers remain 4.4/4.5/6.2. [Executed proof](evidence/phase-2.md#task-40-completion).
- Task 3.3 public original-evidence/reconciliation/resolver proof preserves original observed spelling separately from corrected effective boundary wording and retains original group IDs. Reviewed/paced/package consumers and end-to-end proof remain 4.4/6.2. [Task 3.3 proof](evidence/phase-2.md#task-33-completion).
- Task 3.1 resolves the approved current-reconciliation marked-word TypeError and encoder split with unchanged raw/support/caption spelling and historical replay bytes. Current producer→scene→request/expected/cache and stale-authority rejection pass; new reviewed/paced/package consumers remain 4.4/6.2. [Executed proof](evidence/phase-2.md#task-31-completion).
- Portable current evidence/history compatibility and stale/unsupported/revoked rejection pass public RED→GREEN; source/PCM eligibility and real storage/readiness remain tasks 3–4/6. [Task 2.3 proof](evidence/phase-1.md#task-23).
- Staged evidence/pacing/source/diagnostic declarations type-check; runtime acceptance and wiring remain later owners. [Task 2.1 contract proof](evidence/phase-1.md#task-21).
- Caption prerequisite verified in [caption task 3.4](../archive/2026-10-26-improve-caption-boundary-reconciliation/evidence/phase-1.md#task-34): algorithm-2 effective names reach existing context/expected references with original IDs, unsupported references and unsafe PCM remain blocked; 54 existing acoustic tests pass. This is compatibility evidence only. New review/package/end-to-end acceptance remains unexecuted and Open under tasks 2.1, 3.1, 4.4 and 6.2. PIL-49 now tracks this future consumer obligation separately from PIL-43 current-caption producer closure; no sibling status or task completion changes.

<a id="icl-6"></a>
#### ICL-6: Resolve refined-boundary overlap with the synced canonical specification

Status: Closed
Project row: none
Source: [planning audit](planning-audit.md#baseline-and-existing-work)
Needed by: `improve-acoustic-boundary-recovery`
Required closure:
- Task **6.4** must reconcile newly modified total-silence, visual timing and coverage requirements: omitted pauses are deliberate source-bound exceptions, not implicit weakening or fictitious quiet evidence. Current comparison: [recovery policy](recovery-policy-revision.md).
- Preserve every existing scene-pacing/freshness/publication requirement; explicitly reconcile the canonical blanket weak-character rejection and new contextual/reviewed-evidence contract before archive, without claiming the parent change’s old proof establishes new acceptance. Owner: Tasks 1.2 and 6.4.
- Reconcile the completed caption/numeric baseline and active implemented readiness deltas, preserving their current formats, 60-second inspection policy and branch recovery fixes. October algorithm-2 examples are historical, not the current version selection.
Verification:
- The disposable OpenSpec merge retains original scenario titles and unaffected requirement text, reconciles shell and render-package consumers with validated recovery outcomes and passes strict validation for all 15 merged specs. [Task 6.4 audit](evidence/final-audit.md#ledger-dispositions).

Historical verification before Task 6.4:
- Task 4.5 adds the approved explicit editorial placement scenario and keeps visual-only omission distinct from a safe cut. Task 6.4 owns the full canonical delta resweep. [Decision and proof](evidence/phase-2.md#task-45-editorial-interval-decision-pending).
- Task 1.2 comparison executed: all 18 existing scenario names retained across the four modified requirements; strict OpenSpec validation passes. Actual implementation/delta-merge resweep remains task 6.4, so this record stays Open. [Proof](evidence/phase-1.md#task-12).


Planning refresh: [2026-11-07 dependency/configuration audit](planning-audit.md#refresh-2026-11-07). Historical prerequisite proof retains its original scope.

Apply startup reconciliation (2026-11-08): ICL-1/4/5 match project In progress statuses; no contextual/review runtime closure is claimed. See [startup audit and task 1.1](evidence/phase-1.md#startup-integration-audit).
