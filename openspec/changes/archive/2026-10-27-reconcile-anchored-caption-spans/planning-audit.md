# Planning audits

## Spec context and contradiction audit

Indexed the 14 capability specs (3,456 lines) using requirement headings and size before targeted reads. Primary contracts are narration-subtitle-pipeline, production-timeline and the Narration stage/action requirements in local-frontend-backend-shell. Immediate constraints are immutable approved editorial identity, shared publication readability/global clocks, canonical paced package inputs and immutable approved execution. Render-package/quality/renderer headings and relevant bodies were checked for duplicate or conflicting authority; their existing contracts remain unchanged.

The shipped canonical narration requirements explicitly block missing/extra words and adjacent substitutions. This change modifies those complete requirement bodies to make a narrow exception for validated algorithm-3 spans; it also updates formatting, paced allocation and semantic correspondence. Unaffected scenarios are retained. No new capability namespace, manual editor or speech engine is introduced. Legacy v1/v2 semantics remain frozen; the new policy applies only to explicit successors.

## Dependency-surface audit

No formal blocked-by change and no roadmap dependency was declared. No blocking change is mid-apply. The open `improve-acoustic-boundary-recovery` is related work, not an assumed prerequisite or implemented interface. Its proposal/design and project PIL-45–49 were inspected: contextual acoustic calibration, read/confirm/revoke decision operations, contained audio preview, setup and new review UI remain owned by that sibling. This change does not introduce unused versions of those operations or mark their work complete.

Shipped consumed surfaces and ownership:

| Existing operation/contract | Planned consumption | Task owner |
|---|---|---|
| Approved script/approval freshness, per-segment verified narration generation/regeneration and preview | Read intended text and original audio; retain existing targeted regeneration/preview, no automatic TTS | 1.1, 2.2, 4.1–4.3 |
| Timing generate and explicit reuse-current; raw timing reader/hash/store | One resolver, preserved valid raw cache, exact source binding, frozen v1/v2 reads | 1.3, 2.1–2.5 |
| Shared caption formatting and JSON/SRT/VTT publication/readiness | Generalize to effective units while retaining hard/soft constraints and one global clock | 2.3, 3.3 |
| Timeline generate/read/validate/readiness and semantic/acoustic boundary consumers | Span mapping, independent cut verification, source coverage and forbidden internal cuts | 3.1–3.3 |
| Existing command, timing HTTP route/client, Narration stage/actions | Automatic success, inspectable correction, persistent original-conflict recovery | 4.1–4.2 |
| Current request preparation, package validation/approval/execution, render and quality caption inputs | Bind current mapped exports/media/timeline; verify frozen execution and preserve history | 3.4, 4.3–4.4 |

No newly required capability is left unexposed or ownerless. Existing intentionally unrelated source intake/handoff deferrals PIL-6/36/37 are unchanged. Archived PIL-43/44 blocks and their linked final-audit sections were inspected at `openspec/changes/archive/2026-10-26-improve-caption-boundary-reconciliation/evidence/final-audit.md`: they establish historical v2 wiring/refresh scope, not acceptance of v3 spans. Preserve their closure and add PIL-50–53 for the expanded representation rather than relabel historical proof as new verification. The same archive location was used because the original caption change is archived.

Sibling ownership: existing shipped acoustic adapters are this change's compatibility obligation (PIL-51). The sibling's new review/package consumers must consume whatever current versioned caption authority exists when implemented (PIL-49, still Open); version-3 compatibility is made explicit there. No sibling source artifact, threshold or closure status is changed. This change has no dependency on that future review flow to complete its existing production path.

## External dependency and configuration audit

No new dependency, model download, provider selection, environment variable, credential, port, feature flag, database, bucket or webhook is needed. Existing local Python/faster-whisper/Kokoro/FFmpeg and optional acoustic-model setup remain the runtime baseline. Task 4.5 documents those existing prerequisites and actionable recovery; tasks 2.4/4.1 preserve missing model/runtime/low-confidence categories rather than treating them as text conflicts. Current alignment and writable project cache/history are required; invalid hashes, absent cache and storage failure have explicit tests in tasks 1.3/2.4/2.5/4.1. No implicit setup or inference is permitted for cached refresh.

The diagnostic user project lives outside the repository and may be absent elsewhere. Tasks 1.2/4.3/4.4 own a portable fixture, copy-only real-media acquisition instructions, deterministic full workflow proof and explicit limitations on real-model evidence. No proposal acceptance depends solely on ephemeral `/tmp` files or modifying the user's original project.

## Phase workload and verification limits

Section 1 is medium contract/fixture work; section 2 is heavy correspondence/formatting/cache publication work, with strong mutual cohesion. Section 3 is heavy production-consumer integration; section 4 is heavy operator/reload/full workflow acceptance. Two phases keep the effective-unit contract and its source proof together, then complete production reachability and acceptance. There are 17 unexecuted tasks; all four local/project obligations are Open. Propose writes no apply handoff or passing implementation evidence.
