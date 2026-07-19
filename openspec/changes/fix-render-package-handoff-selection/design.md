## Context

Render-package task files already survive backend and browser restarts under the agent-handoff domain, and the production workflow API can read one task when given `packageTaskId`. The shell does not expose task discovery, however, and React stores the ID returned by request creation inside `ProductionPackageWorkflow`. Every shared stage refresh reloads the aggregate without that ID; remounts and browser reloads therefore return “no task selected.” Package import also returns domain-level `invalid` results as successful HTTP responses, but React discards resolved bodies and refreshes, hiding the validation evidence.

The default local runtime compounds the recovery problem by generating `local-shell-N` IDs from a process-local counter. A restart resets the counter, while handoff creation currently writes request/status/result files with overwrite semantics. Durable task selection must therefore begin with non-overwriting creation and domain-owned discovery.

The existing handoff service owns task layout and validation; the production workflow facade owns shell composition; React must not inspect project files or infer package validity. Existing valid package evidence must remain independently readable when task discovery, selection, or import fails.

## Goals / Non-Goals

**Goals:**

- Guarantee that creating a handoff never overwrites an existing task, including after backend restart or concurrent collision.
- Discover validated project-local render-package task summaries through the public handoff boundary.
- Expose the task collection and selected task through the production workflow aggregate.
- Let the operator select an existing task and restore that selection across actions and browser reloads.
- Keep status, import, rerun, and recovery operations bound to the selected task and display their structured outcomes.
- Preserve partial aggregate state and prior package evidence when handoff operations fail.

**Non-Goals:**

- Repairing the current Path of Exile package manifest or deleting `local-shell-3`.
- Changing render-package member/upstream validation or defining a canonical producer upstream snapshot.
- Launching or supervising Codex from the application.
- Adding generic handoff archival/deletion, pagination, multi-user coordination, or remote synchronization.
- Changing domain-invalid mutation responses from HTTP 200 to transport errors.

## Decisions

### 1. Make collision safety an invariant of handoff creation

`AgentSkillHandoffService.createTaskRequest` will reserve a task directory exclusively before writing any task artifact. When the injected ID source produces an existing identity, creation will request another candidate up to a bounded limit; exhaustion returns a typed collision/dependency result without touching any existing bytes. The default incrementing allocator can then advance past IDs left by a previous process while retaining readable `local-shell-N` names.

Collision checks only in the frontend were rejected because commands and future callers can create tasks without React, and a read-then-write existence check alone is race-prone. Replacing IDs immediately with UUIDs was also rejected because exclusive reservation is still required for correctness and readable local IDs are useful to operators.

Task artifact publication will retain the existing service's validation and registration boundaries. Tests will prove byte-for-byte preservation of an existing request/status/result set when candidate IDs collide.

### 2. Add domain-owned task discovery with validated summaries

The handoff service and command surface will add a project-scoped list operation with an optional `taskKind` filter. It will enumerate the service-owned task collection, validate request/status/result artifacts through existing validators, and return stable summaries containing task ID/kind, target skill, created/updated timestamps, status, validation state, and result availability. Invalid task entries will be returned as typed per-task issues rather than aborting the entire collection or exposing filesystem paths.

Having the production facade scan `project.json` registrations was rejected because registration names and task layout are handoff persistence details, and stale registrations could misrepresent task validity. A task list derived only from in-memory requests was rejected because restart recovery is the primary use case.

### 3. Compose collection and selection in the production workflow

The aggregate read model will expose a `packageHandoffs` resource alongside the existing selected `packageHandoff` resource. An explicit `packageTaskId` remains authoritative. Without one, the facade recommends the newest non-imported valid render-package task, falling back to the newest valid render-package task; it returns the resolved selected ID so the client can persist it. Invalid entries remain visible as diagnostics but are never automatically selected.

Keeping only “latest task” was rejected because a newer failed or accidental request can coexist with an authored earlier task. Requiring operators to type an ID was rejected because the application already owns durable discovery.

### 4. Treat the selected task ID as project-scoped navigation state

The top-level shell, not `ProductionPackageWorkflow`, will own the selected package task. The frontend will encode it as the `packageTaskId` URL query parameter, pass it to every Render/Outputs production-workflow load, and clear or replace it when switching projects or choosing another task. On first load without a query parameter, the frontend adopts the aggregate's recommended selection and updates the URL without adding a history entry; explicit user selection adds/replaces navigation state consistently.

URL state was chosen over component state because it survives remounts and browser reloads and makes the selected task inspectable. Local storage was rejected because it can silently apply a task from another project or stale browser profile. The task ID remains validated by the backend, so URL editing cannot bypass project containment.

### 5. Interpret domain mutation outcomes before refreshing the selected task

Package request, import, status, and rerun actions will retain their resolved response long enough to classify the domain status. Successful import refreshes the aggregate with the same selected ID. Invalid/recovery-required import displays all structured issues, preserves readable package siblings, requests or exposes rerun guidance for that same task, and then refreshes without clearing selection. Transport failures continue through the existing route-error path.

Changing every domain-invalid result into HTTP 409 was rejected because current service/route contracts deliberately represent many mutation outcomes as typed response bodies and existing callers rely on them. Treating every resolved promise as success is the bug being removed.

## Risks / Trade-offs

- **[Large or damaged task collections make listing noisy]** → Validate entries independently, return partial summaries plus typed issues, filter to `render-package` in the production facade, and defer pagination until demonstrated necessary.
- **[Exclusive reservation leaves a partial new task after a later write failure]** → Never mutate a pre-existing directory, preserve typed dependency failure evidence, and keep creation tests focused on existing-byte preservation; transactional publication improvements beyond the new reservation remain separate if needed.
- **[Automatic recommendation selects an unintended newer task]** → Treat it only as a default, display the full selector, and make explicit URL/operator selection authoritative.
- **[URL state leaks between projects]** → Clear selection on project switch and accept a query task only after the selected project's aggregate validates it.
- **[Refreshing after invalid import hides the action evidence]** → Keep mutation feedback in top-level/project-scoped state until a subsequent operator action or successful replacement, while refreshing the same task's durable status.

## Migration Plan

1. Add collision-safe creation and public list contracts without changing existing task files.
2. Add production aggregate collection/selection resources and routes while keeping callers that omit `packageTaskId` compatible.
3. Add URL-backed frontend selection and structured mutation feedback.
4. Load existing projects unchanged; their current task directories become discoverable without migration.

Rollback may remove the selector and list route while leaving all task files intact. Collision-safe creation is backward-compatible and should remain even if UI rollout is reverted.

## Open Questions

No blocking product decisions remain. Generic task archive/delete behavior and canonical render-package upstream snapshot authoring are explicitly deferred to separate changes.
