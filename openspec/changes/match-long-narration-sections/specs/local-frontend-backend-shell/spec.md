## ADDED Requirements

### Requirement: Narration explains recovery for long-section caption blockers

The Narration stage SHALL route long-section caption recovery through its existing timing, cached refresh and review actions. If the system cannot safely partition a section, the blocker SHALL identify the affected segment, provide a bounded excerpt or support interval when available, and explain the cause and available recovery. The stage SHALL distinguish this failure from missing or stale alignment and SHALL avoid asking the operator to split a segment through an unavailable control.

#### Scenario: Refresh a long section with current verified alignment

- **WHEN** verified audio and current alignment are available for a long section
- **THEN** the operator can use **Refresh captions from existing alignment** in the regular Narration workflow and inspect the resulting publication state or a localized blocker

#### Scenario: Report a partition failure without presenting the whole section

- **WHEN** a long section lacks a verifiable boundary or exceeds the bounded window work allowance
- **THEN** Narration presents a concise localized blocker and does not offer a wording confirmation solely for the partition failure
- **AND** a genuine reviewable wording conflict retains its listening preview and existing confirmation and refresh behavior
