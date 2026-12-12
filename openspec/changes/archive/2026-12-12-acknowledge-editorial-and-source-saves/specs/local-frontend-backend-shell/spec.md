## MODIFIED Requirements

### Requirement: Workflow-changing mutations reconcile dashboard state
The frontend SHALL reconcile the complete dashboard projection after a successful mutation that can change workflow progression, while preserving explicit inspection navigation except when the completed action advances the currently recommended stage.

#### Scenario: Successful artifact import advances review
- **WHEN** an operator imports a valid editorial artifact bundle
- **THEN** the app refreshes dashboard and artifact state and selects Research Brief without requiring project reload

#### Scenario: Successful editorial approval advances review
- **WHEN** an operator approves the current recommended Research Brief, Script, or Storyboard stage
- **THEN** the app refreshes the dashboard and selects the newly recommended stage

#### Scenario: Source mutation refreshes progression
- **WHEN** an operator removes or approves sources
- **THEN** the app refreshes source state and the dashboard projection so stale approval and downstream guidance are immediately visible

#### Scenario: Refresh does not steal explicit inspection
- **WHEN** the operator is inspecting a stage other than the current recommended stage and a non-progression refresh completes
- **THEN** the app preserves the explicitly selected stage while updating its badges and guidance

Successful package mutations SHALL acknowledge their own authoritative result without awaiting full-project dashboard projection. Relevant package/render reads and canonical dashboard reconciliation SHALL have explicit independently owned success, failed and superseded outcomes. Pending, failed or obsolete readiness SHALL revoke stale render eligibility while preserving labeled readable evidence. Dashboard reconciliation SHALL retain canonical projection semantics and navigation ownership.

#### Scenario: Slow dashboard does not hide saved package action
- **WHEN** a package mutation succeeds and full-project dashboard reconciliation is delayed
- **THEN** package success and bounded readiness refresh remain visible independently of that dashboard read and a later dashboard response cannot reclaim navigation or replace newer state

#### Scenario: Refresh failure differs from navigation supersession
- **WHEN** a dependent refresh fails or becomes obsolete after navigation
- **THEN** current-context failure shows retryable read guidance while superseded work produces no error against another context; neither is misreported as mutation failure

For inline Script field saves, editorial approvals, and pending source capture, the shell SHALL identify the mutation while it runs and show its confirmed result independently of dashboard and stage reconciliation. It SHALL preserve the submitted draft on rejection. If the operation outcome is unknown, the shell SHALL offer read-only reconciliation before permitting a deliberate repeat of the action. The shell SHALL preserve readable evidence across failed reads and use current request and navigation ownership when applying feedback and refreshed evidence.

#### Scenario: Repeated submission while an action is pending
- **WHEN** an operator begins a covered action and attempts to submit it again before the mutation settles
- **THEN** the shell shows the action name while it runs and issues only one mutation

#### Scenario: Confirmed Script save precedes status reads
- **WHEN** a Script field edit returns a recognized persisted result, including an accepted no-op, and dashboard or stage refresh is still pending
- **THEN** the shell shows that the edit was saved alongside the refresh state

#### Scenario: Editorial approval is acknowledged for the reviewed artifact
- **WHEN** an editorial approval response confirms approval of the submitted artifact version and hash
- **THEN** the shell acknowledges the approved stage before reconciliation completes and keeps the acknowledgment through automatic advancement for that approval
- **AND** if the Storyboard response also contains a generated-image confirmation or attachment issue, the shell reports the issue alongside the saved approval and preserves its recovery guidance

#### Scenario: Capture feedback reflects individual source outcomes
- **WHEN** the pending source capture response returns the completed batch
- **THEN** the shell acknowledges the batch outcome before dashboard or stage refresh, distinguishes empty, successful and issue-bearing results using the returned source outcomes, and keeps per-source recovery guidance for partial or failed entries

#### Scenario: Capture result survives unavailable follow-up state
- **WHEN** pending source capture completes but a subsequent source workflow read is unavailable
- **THEN** the persisted capture result remains available to the shell independently of that read, and the shell shows that status could not be refreshed without describing capture as rejected

#### Scenario: Confirmed result survives dashboard or stage refresh failure
- **WHEN** either read fails after a covered action is confirmed
- **THEN** the shell retains the action acknowledgment and any readable evidence, applies any independently successful read in its current context, and offers **Refresh status** with an indication that the affected evidence may be stale
- **AND** selecting **Refresh status** issues only the necessary reads and updates the evidence if they succeed

#### Scenario: An explicit rejection preserves the submitted Script draft
- **WHEN** a structured domain response confirms that a Script edit was rejected
- **THEN** the shell identifies the failed save, displays the relevant validation or recovery detail, and leaves the submitted draft available for correction

#### Scenario: A lost write response requires reconciliation before resubmission
- **WHEN** the shell cannot confirm whether a covered mutation completed
- **THEN** it shows that the result is unknown, offers **Refresh status**, and prevents repeat submission until current evidence of the intended target can be reviewed
- **AND** refresh checks the intended Script field and value, editorial approval identity, or pending source IDs as applicable, reports the observed state without attributing it to the original action, and preserves uncertainty when necessary evidence remains unavailable

#### Scenario: Late results respect project and tab ownership
- **WHEN** a covered action or its refresh settles after a project switch, explicit tab selection, or a superseding request
- **THEN** stale feedback and evidence cannot replace the current context or move the operator away from their explicit selection, and unresolved recovery remains scoped to its original target
