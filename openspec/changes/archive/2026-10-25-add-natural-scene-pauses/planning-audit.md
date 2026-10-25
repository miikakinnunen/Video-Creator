# Planning audits

Planning-only findings, 2026-10-22. Verification below names requirements for apply, not executed implementation proof.

## Scope and spec review

Indexed all 14 capability specs (3,097 lines) by requirement heading; fully read production-timeline, narration-subtitle-pipeline and render-package-lifecycle, then relevant shell narration, structured storyboard-linkage and producer-contract sections. Primary concepts: scene boundaries, measured speech, pauses, caption mapping, timeline freshness and package placement. Existing proportional-only allocation is explicitly modified, not duplicated as an unrelated capability. Existing global-clock caption/readability and immutable approval rules remain constraints. Related image requirements require canonical scene times; consume the new visibility intervals without changing image assignments.

`improve-caption-phrase-grouping` is complete in code but unarchived. It is not a formal blocked-by dependency for this proposal. Preserve its changes, cross-phrase provenance, synchronization and caption preferences; no edit to its state is planned. PIL-31 and PIL-38 remain Closed for their shipped scope: this proposal does not claim those historical proofs cover new pacing behavior and seeds new obligations instead of rewriting their evidence. Reviewed their relevant archived blocks; no historical closure is relied on as proof of new functionality.

## Dependency-surface audit

No formal `blocked-by` change is declared: this is an enhancement over shipped capabilities, not a new roadmap slice waiting for an unfinished prerequisite. The consumed shipped public contracts are nevertheless audited below.

| Shipped boundary | Public surface | Consumption / preservation in this change |
|---|---|---|
| production-timeline | generate, read, validate, readiness; explicit non-speech, structured linkage and freshness | Tasks 1.2–1.3, 2.1–2.3, 3.4 and 4.1–4.3 extend these same operations, retaining existing explicit non-speech callers and adding policy/sample/visibility coverage. |
| narration-subtitle-pipeline | generate segments, preview, regenerate segment, generate production timing, format/export SRT/VTT/rich JSON, readiness/render blocking | Tasks 3.1–3.4, 4.2–4.3 consume audio/alignment/exports/readiness and preserve generation/preview/regeneration; no new TTS API or provider capability is left unexposed. |
| research-script-storyboard-artifacts | approved structured scene/section linkage, normalized narration validation, metadata and changes | Tasks 1.2 and 2.1 consume approved scene narration/linkage and freshness; existing import/edit/approval operations remain reachable and unchanged. |
| render-package-lifecycle | request/prepare, import, inspect/validate, read/readiness, approve, immutable execution | Tasks 5.1–5.3 and 6.1 consume the new timed inputs through the existing lifecycle; preserve registration, member checks, image uses, history and current approval gates. |
| local shell | narration stage reads, generation routes, action outcomes, next-action/recovery projection | Tasks 4.1–4.3 exercise default startup, typed command/client and existing UI operations; no new screen or separate feature flag. |

No required dependency capability is left unowned or deliberately unexposed. Existing unrelated deferred work remains with PIL-6, PIL-36 and PIL-37; pacing does not implement agent handoffs, video intake or source screenshot upload. In particular, future narration-exclusive video intervals must compose with the canonical map when that already named trigger is implemented; no new future owner is invented here.

## External dependency and configuration audit

| Runtime dependency/configuration | First-use check and recovery planned | Discoverable setup planned | Obligation |
|---|---|---|---|
| Shared `scenePauseSeconds` / visual lead-in / policy version | Validate finite ranges, record effective identity, expose restart/policy staleness; tasks 1.2, 4.1–4.3 | Document exported default location, restart, command override and successor regeneration; 6.2 | PIL-39 / PIL-41 |
| Source PCM WAVs and current alignment | Hash/media checks, safe-boundary and missing/ambiguous timing recovery; 2.1–2.2, 3.1, 4.2 | Existing source prerequisite setup plus pacing recovery docs; 6.2 | PIL-39 |
| Existing FFprobe/FFmpeg media capability | Check resolved executable on first pacing/media use and return tool-specific install/configuration guidance; no raw process error or silent unpaced fallback; 3.1 | Extend existing narration/render setup docs with exact commands/prerequisites; 6.2 | PIL-39 |
| Writable project staging and atomic/recoverable persistence | Actionable storage/lock/registration/restart errors and unchanged prior state; 3.3 | Document storage prerequisites and restart recovery; 6.2 | PIL-40 |
| Existing HyperFrames renderer/browser for final proof | Keep existing tool preflight and actionable recovery; 5.3 | Existing render setup plus paced package sequence; 6.2 | PIL-42 |

No new credential, provider/model selection, port, database, bucket, webhook, external service or environment variable is introduced. Pause-only retuning must not initialize TTS/alignment models when source evidence is current. Any implementation choice adding a dependency must update this audit, setup and first-use recovery before closure.

## Ledger disposition

Four new project/local obligations are seeded Open. Each is owned by this change and maps to concrete tasks and planned verification. No implementation evidence, phase handoff or completion claim is produced at proposal time. All existing project statuses and archived records are retained.

## Approved acoustic extension and final audit reconciliation

The original no-new-model audit above is historical proposal-time scope. On
2026-10-24 the user approved the [independent acoustic contract](acoustic-implementation-contract.md)
and tasks 6.0a–d. It adds one pinned CPU quantized ONNX model with explicit
hash-verified installation, reuses the existing Python/NumPy/ONNX/FFmpeg runtime
and existing cache settings, and introduces no credential, GPU, service, port or
new environment variable. The ONNX dependency is explicitly pinned at the
already resolved 1.27.0 version. ICL-1/PIL-39 and ICL-3/PIL-41 own its setup and
actionable failures; ICL-2/PIL-40 owns bound evidence/publication/cache freshness;
ICL-4/PIL-42 owns frozen consumption/media acceptance.

Current executed setup, 15 fault cases, default route/restart/cache and actual
producer/package proof are recorded in [task 6.0d](evidence/phase-3.md#task-6-0d-resumed-fault-and-consumer-verification),
actual source-preserving preview proof in [6.1](evidence/phase-3.md#task-6-1-actual-double-slit-pause-comparison),
and discoverable operator setup in [6.2](evidence/phase-3.md#task-6-2-operator-documentation).
The final whole-change audit supersedes planning-only statuses and inventories;
its result lives in [final evidence](evidence/phase-3.md#final-gate).
