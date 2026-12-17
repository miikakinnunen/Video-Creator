## ADDED Requirements

### Requirement: Long narration sections use bounded caption correspondence windows

For current source caption generation and cached refresh, the system SHALL process sections that exceed the existing whole-section correspondence budget using bounded windows when the original evidence supports a safe partition. The system SHALL use uniquely placed, ordered anchors validated against both complete sequences, retain complete measured and reviewed spans, and apply the existing correction rules using original context. The system SHALL preserve the existing matching behavior for sections within the whole-section budget. Window selection and matching SHALL enforce per-window and aggregate work bounds.

#### Scenario: Publish captions for a long section from existing alignment

- **WHEN** an approved section exceeds the whole-section budget and current raw timing provides uniquely anchored windows and sufficient correspondence
- **THEN** cached refresh produces one complete source result for the original section without invoking synthesis or speech recognition or requiring editorial reapproval
- **AND** JSON, SRT and VTT use approved display wording and preserve original measured support through publication and restart

#### Scenario: Preserve the existing short-section path

- **WHEN** the approved and observed sequences fit within the existing whole-section budget
- **THEN** the system uses the existing correspondence rules and emits equivalent captions, diagnostics and review eligibility for the same source, policy and decisions

#### Scenario: Preserve a reviewed phrase or replacement near a seam

- **WHEN** a proposed seam would divide a reviewed phrase, replacement span or original measured unit or omit required original context
- **THEN** the system uses a safe partition with sufficient context or returns a localized blocker
- **AND** a published result retains original word and phrase identities, order, original timings and current review bindings without inventing timestamps or anchors

#### Scenario: Reject ambiguous or unsupported partitions

- **WHEN** anchors are repeated, contradictory or insufficient, or the remaining region exceeds the bounded work allowance
- **THEN** the system identifies the affected region with an actionable diagnostic and activates no partial caption successor
- **AND** a localized wording mismatch uses the existing eligibility rules and remains separate from an inability to prove a safe partition

#### Scenario: Validate long-section proof for current consumers

- **WHEN** a windowed source caption result is read after restart, consumed by the production timeline or presented with changed source timing, approval or review evidence
- **THEN** readers validate the recorded window policy and original source bindings, preserve immutable history and reject stale or inconsistent results under the existing freshness rules
