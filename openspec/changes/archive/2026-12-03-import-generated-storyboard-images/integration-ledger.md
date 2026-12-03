# Integration Closure Ledger

> Maintained by apply runs. See the [project integration ledger](../../../../planning/integration-ledger.md).

<a id="icl-1"></a>

#### ICL-1: Generated results reach production import and guarded previews

Status: Closed
Project row: PIL-65
Source: [Design decisions 1–2](design.md#1-publish-one-project-local-result-with-a-versioned-companion-manifest)
Needed by: `import-generated-storyboard-images`
Required closure:
- Wire default startup and typed HTTP import/result/preview operations to contained local files, editorial validation, the production static decoder, and durable version-bound candidates.
- Recover incomplete import publication and explain missing or inconsistent handoff, decoder and storage failures through the normal entry point.
Verification:
- [Default-startup HTTP](evidence/phase-1.md#task-14) verified fixed-path import, guarded previews, and typed storage and decoder recovery. [Service proof](evidence/phase-1.md#task-13) verified duplicate import, concurrent editorial changes and restart recovery.

<a id="icl-2"></a>

#### ICL-2: Confirmed generated images use current approval and scene-image intake

Status: Closed
Project row: PIL-66
Source: [Design decision 3](design.md#3-capture-confirmation-in-the-storyboard-approval-flow)
Needed by: `import-generated-storyboard-images`
Required closure:
- Extend the accepted Open Design storyboard flow and carry confirmed candidate identities through the app to guarded production activation.
- Preserve manual uploads, reconciliation and newer assignments. Surface saved approval, pending/failed images and retry outcomes independently and refresh workflow evidence.
Verification:
- [Default-startup desktop and narrow browser proof](evidence/phase-2.md#task-25) verified review, approval, automatic attachment, skip and retry under saved approval. [Guarded activation proof](evidence/phase-2.md#task-23) verified manual preservation, explicit reconciliation, supersession and restart.

<a id="icl-3"></a>

#### ICL-3: The external video-script-with-images skill produces the documented generated-result contract

Status: Closed
Project row: PIL-67
Source: [Design decision 5](design.md#5-coordinate-the-companion-skill-outside-this-repository)
Needed by: `import-generated-storyboard-images`
Required closure:
- Publish a reproducible manifest example and first-use guidance for `video-script-with-images` and its image-generation capability. Missing capability must allow editorial-only completion with actionable setup guidance.
- Accept a real output from the separately maintained `video-script-with-images` skill. The operator chooses which images to generate before the skill writes project-local results.
Verification:
- Browser import verified the explicitly opted-in companion image and both editorial-only branches. The rollout guide describes generator setup and fallback. [Runtime proof](evidence/phase-3.md#task-31) · [Setup and recovery verification](evidence/phase-3.md#task-33)

<a id="icl-4"></a>

#### ICL-4: Imported images reach the existing package and rendered video

Status: Closed
Project row: PIL-68
Source: [Design decision 4](design.md#4-use-the-existing-render-handoff)
Needed by: `import-generated-storyboard-images`
Required closure:
- Confirm image activation produces current ordinary assignments consumed by package preparation and authoring, preserving exact bytes, fit, canonical timing and separate package approval.
- Confirm unresolved image cases retain scene-specific recovery through the existing Render entry point.
Verification:
- The default package lifecycle verified scene-specific recovery, exact frozen image bytes, separate approval and decoded video at canonical scene times. [Runtime proof](evidence/phase-3.md#task-32) · [Setup and recovery verification](evidence/phase-3.md#task-33)

## Proposal audit

No unshipped OpenSpec change blocks this one. The app builds on these shipped public surfaces:

| Surface reviewed | Use in this change | Availability of sibling operations |
|---|---|---|
| Editorial artifact import, validation, reads, edits, claims and flags, readiness and history | Tasks 1.1–1.4 validate and import through the editorial boundary, then project its current identity. | Pasted JSON, review, flags, edit and other import entry points remain available through their existing routes. |
| Approval create/read, readiness, freshness, history, unlock and regeneration | Tasks 2.2–2.4 use explicit current storyboard approval and existing workflow refresh. | Earlier stage approvals and regeneration keep their existing controls and semantics. |
| Workspace discovery, validation, registration, recovery and stale propagation | Tasks 1.3–1.4 use current project containment and mutation conventions. Tasks 2.3–2.4 use existing asset and workflow updates. | Workspace creation, discovery and generic operations retain existing entry points. |
| Registry registration, metadata, rights, usage, warnings and file verification | Tasks 2.3 and 3.2 use the production asset activation and verified file reads. | Registry metadata and rights behavior retain their existing owners and readers. |
| Visual materialization preparation, candidate intake, preview, presentation, reconciliation, declaration/failure recording and readiness | Tasks 1.2, 1.4 and 2.2–2.5 use intake, preview, reconciliation and readiness. Task 3.2 exercises normal preparation and scoped graphics authoring. | Manual Fit/Fill and replacement, and existing scriptable graphics/materialization operations retain their entry points. |
| Package handoff request, selection, import, approval, validation, execution and recovery | Task 3.2 uses the current package lifecycle and canonical timeline. Task 3.3 checks existing recovery guidance. | Generic editorial agent task management remains with PIL-6, separate from fixed-location result import. |

Shipped implementation evidence is recorded in the [scene image verification notes](../2026-10-20-add-scene-image-intake/final-verification-notes.md#public-and-runtime-surface-sweep) and the [project archive](../../../../planning/integration-ledger-closed.md). PIL-13, PIL-23 and PIL-32–35 retain their existing closure. PIL-6, PIL-36 and PIL-37 retain their existing owners for general editorial agent handoff, video intake and source-evidence screenshot bytes. No shipped operation loses its public path or needs a new deferral.

The app requires no new provider, credential, port, environment variable or executable. Tasks 1.4 and 3.3 cover actionable missing/invalid decoder, storage and handoff inputs and fresh setup documentation. Task 2.1 uses Open Design as a development prerequisite with existing [verification and design provenance](../../../../docs/render-package.md#verification-and-design-provenance). Task 3.1 checks the external skill's image capability at first use and its documented editorial-only fallback. Task 3.2 uses the existing local browser, FFmpeg and render toolchain.
