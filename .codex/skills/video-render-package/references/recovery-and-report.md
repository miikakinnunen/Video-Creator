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
| Missing quality-review declaration | `regenerate-render-package` | Re-author caption regions, scene/visual roles, review points, expected evidence, and attribution identities; do not infer a pass from composition source. |
| Missing/changed package member | `restore-package-member` | Restore exact bytes or author a meaningful successor. |
| Extra package-root file | `remove-undeclared-package-file` | Remove the unintended file or declare it with its true role. |
| Remote/absolute render reference | `freeze-external-render-input` | Resolve/copy permitted media locally and declare it. |
| Missing/stale upstream input | `refresh-upstream-inputs` | Stop authoring and request a current handoff. |
| Missing active package | `import-render-package` | Candidate may be authored; application performs import. |
| Missing package approval | `approve-render-package` | Return review evidence; operator/application owns approval. |
| Failed activation/publication | `inspect-failed-package-attempt` | Preserve candidate and prior active version; surface application evidence. |

An unresolved visual requirement enters one bounded recovery attempt when its structured kind and operator instructions authorize a treatment. Record composition declarations or frozen media only through the public visual-materialization boundaries, then re-read the new ledger/registry identities. If the boundary is unavailable or resolution fails, report the scene ID, requirement ID, ledger status, issue, and materialization recovery as blocking.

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

Writable producer-owned paths are task-specific staging/backup data and the request-declared package outputs. Upstream editorial, approval, narration, timeline, and caption artifacts remain read-only. Visual-materialization and asset-registry state may change only through an authorized public `record-composition` or `resolve-candidate` operation; direct edits remain outside the producer boundary.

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
