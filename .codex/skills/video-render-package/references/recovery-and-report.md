# Recovery and Report Contract

## Outcomes

Every run ends in one of two honest states:

- **Candidate ready:** all declared outputs exist, producer gates pass, and the application may import them.
- **Blocked:** any previous valid manifest and member bytes remain unchanged; the caller response names every affected input/member, expected versus actual evidence, and recovery action.

## Recovery mapping

| Condition | Action | Producer behavior |
|---|---|---|
| Unsupported schema | `regenerate-render-package` | Use the installed v1 contract; never coerce future fields. |
| Malformed or inconsistent manifest | `repair-render-package-manifest` | Fix the draft and rerun finalization. |
| Missing/divergent sceneImageUses, legacy image package, replaced image or changed fit | `regenerate-render-package` | Refresh assignments and create a fresh application request; preserve previous package/task/output. Never invent declarations or acquire replacement media. |
| Missing quality-review declaration | `regenerate-render-package` | Re-author caption regions, scene/visual roles, review points, expected evidence, and attribution identities; do not infer a pass from composition source. |
| Missing/changed package member | `restore-package-member` | Restore exact bytes or author a meaningful successor. |
| Extra package-root file | `remove-undeclared-package-file` | Remove the unintended file or declare it with its true role. |
| Remote/absolute render reference | `freeze-external-render-input` | Resolve/copy permitted media locally and declare it. |
| Missing/stale upstream input | `refresh-upstream-inputs` | Stop authoring and request a current handoff. |
| Legacy request, absent preparation or bounded scope | `refresh-package-request` | Explicitly prepare in the application and create a new request; retain request/status/result history. |
| Missing Node/tsx/command or project access | `configure-producer-command` | Restore Node >=22, repository `npm ci`, and contained readable/writable project paths; see producer-command.md. |
| Active producer lock or changed fulfilled declaration | `refresh-package-request` | Wait/inspect/retry or reuse fulfillment; do not overwrite another producer's lock or evidence. |
| Missing active package | `import-render-package` | Candidate may be authored; application performs import. |
| Missing package approval | `approve-render-package` | Return review evidence; operator/application owns approval. |
| Failed activation/publication | `inspect-failed-package-attempt` | Preserve candidate and prior active version; surface application evidence. |

Only current typography-only/generated-graphic requirements named by the versioned scope enter bounded authoring. Record through [producer-command.md](producer-command.md), then inspect all six refreshed identities. Missing media uses the existing application workflow before a new request; no acquisition/intake adapter is added here. Unavailable or failed recording returns exact scene/requirement/ledger/recovery evidence. Unresolved or failed coverage keeps sealing blocked.

## Report shape

When the request declares a Markdown companion, write these sections:

```markdown
# Render Package Report

## Identity
- Task: ...
- Project: ...
- Package: ... version ...
- Package hash: Sealed in manifest after this report is hashed

## Upstream snapshot
| Capability | Artifact | Version | Hash | Additional identity |

## Creative direction
- Operator constraints
- Design assumptions
- Scene/beat coverage

## Materialization coverage
| Scene | Requirement | Fulfillment | Package treatment | Asset/declaration identity |

## Validation evidence
| Gate | Command | Result | Evidence path |

## Previews
- Preview ID, kind, timeline time, path

## Warnings and recovery
| Severity | Code | Subject | Message | Recovery |
```

Use `None` explicitly when a section has no entries. Keep warnings descriptive: rights status and operator review needs are evidence, not legal conclusions.

Keep report bytes deterministic for unchanged inputs. Because the report is itself a hashed package member, place the final package hash only in `manifest.json` and the caller return; embedding it in the report would create a circular hash dependency.

## Mutation boundary

Writable producer-owned paths are task-specific staging/backup data, declaration JSON and request-declared outputs. Editorial, approval, narration, timeline and captions remain read-only. Visual-materialization changes only through scoped production recording. Additional media/registry mutations remain in the existing application workflow before a refreshed request; direct edits remain outside the producer boundary.

Application-owned paths include the request's `statusRef`, imported handoff results, active/version package persistence, approval records, render attempts, and promoted video outputs.

## Failure return

When blocked, return the following to the caller. Write it to the declared report only when doing so cannot change a member of a previous valid package:

1. the last completed skill step;
2. every blocking issue using stable public codes where available;
3. exact affected field, member path, or upstream capability;
4. expected and actual identities when known;
5. one public recovery action per issue;
6. whether a prior valid candidate was preserved.

Do not mark producer validation valid, edit status/result files, approve, or render to conceal a blocked handoff.
