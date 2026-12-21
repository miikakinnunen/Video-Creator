## Why

Opening a project or reading a workflow stage can leave the shell pending indefinitely. When a read fails, generic feedback and lost HTTP status make it difficult to tell whether to retry a read or address a workflow prerequisite. [Workflow feedback issue 7](../../../../planning/issues/2026-12-11-workflow-feedback-issues.md#issue-7--workflow-reads-can-wait-indefinitely-and-lose-timeout-context)

## What Changes

- Give ordinary project dashboard and stage evidence reads a delayed status message and a finite browser observation deadline. Propagate cancellation to the requests and ignore results from superseded reads.
- Offer a read-only retry for the affected project or stage. Keep prior evidence visible with a freshness indication and apply independently successful dashboard evidence.
- Preserve HTTP status on failed responses with non-JSON bodies. Distinguish browser deadlines, HTTP failures, network failures, backend inspection outcomes, and domain prerequisites.
- Apply the same bounded read behavior to ordinary follow-up observations during workflow reconciliation. Preserve saved action feedback, exact render and quality identities, and existing specialized recovery behavior.

## Capabilities

### New Capabilities

### Modified Capabilities

- `local-frontend-backend-shell` gains bounded, recoverable project opening, stage reads, and workflow reconciliation.

## Impact

- Affects shell navigation and stage refresh state, the typed frontend API client, and stage read adapters including Storyboard's independent resources.
- Uses existing backend routes, inspection contracts, and the browser deadline helper. Extends shell, transport, and workflow reconciliation regression coverage.
