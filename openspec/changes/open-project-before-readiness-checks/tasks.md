<!-- PHASE-PLAN sections=3 tasks=7 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.

**Single phase — all 3 sections, 7 tasks**
Reason: Project entry and background readiness form one navigation flow, and the same deferred-read scenario verifies the route, workspace, and recovery together.
<!-- END-PHASE-PLAN -->

## 1. Lightweight project entry

- [ ] 1.1 Add the typed project-entry route and client read through the default backend, using current workspace metadata and guided missing or invalid project recovery. Test that valid entry makes zero workflow or provider readiness calls and that the canonical dashboard continues to return authoritative evidence.
- [ ] 1.2 Wire normal Open to the entry read, mount the existing workspace header and navigator with explicit pending guidance, and use the mounted project ID for stage inspection. Exercise project-entry delay and failure on the card, independent stage reads, keyboard navigation, and unavailable controls when prerequisite evidence is missing.

## 2. Background readiness and recovery

- [ ] 2.1 Start one bounded canonical dashboard observation after workspace entry. Apply the reported stage before explicit navigation, preserve stage and package-task context otherwise, and respect existing mutation and render observation ownership. Use a dedicated 20-minute browser deadline for this read and its retry.
- [ ] 2.2 Show scoped timeout and failure feedback with a read-only retry in the mounted workspace. Cover delayed success, timeout and retry, HTTP and network failure, readable stage content while pending, and retry after confirmed creation with one create request. Use a controlled clock to prove success past 315 seconds, expiry at 20 minutes, and a fresh deadline on retry.
- [ ] 2.3 Guard entry and dashboard publication with project, navigation, and request ownership. Exercise late success and failure after project switch, return to browser, retry, and a newer authoritative mutation or refresh.

## 3. Default application verification

- [ ] 3.1 Exercise the default browser entry, client, and backend with a deterministic deferred readiness read. Observe the workspace and its usable navigator before releasing readiness. Prove that Retry reads only the canonical dashboard and that a sibling project can open while the old read is pending.
- [ ] 3.2 Run the focused shell, discovery, workflow-read, render-tracking, package-selection, and mutation-reconciliation regressions, plus the TypeScript build and strict OpenSpec validation. Record the route-to-browser proof and close the integration ledger records when verified.
