## ADDED Requirements

### Requirement: Confirmed phrase groupings reach approved synthesis and measured captions

The system SHALL load the applicable grouped new-synthesis decisions against the current approved script before provider execution. It SHALL bind the exact display-to-spoken mapping and validated grouping to the plan and verified audio. The requested synthesis set SHALL remain blocked for any unresolved required item in that set or a missing current script approval. Caption reconciliation and refresh SHALL verify the complete grouped speech against original measurements with uniquely attributable support. Published JSON, SRT and VTT SHALL preserve approved display text and SHALL retain original measured identities and timing.

#### Scenario: Approved grouped wording reaches the provider and exports
- **WHEN** an applicable grouped review confirms “fifty-two seven-day weeks,” narration is explicitly generated under the current approval, and measured recognition renders it as “52 seven-day weeks” with sufficient uniquely attributable support
- **THEN** the provider receives the original grouped wording and caption exports display the approved phrase with current verified provenance and original support

#### Scenario: A saved review cannot replace script approval or measured speech
- **WHEN** a review is saved against an unapproved active script, or approved synthesis later produces recognition with a different value, missing unit, or ambiguous support
- **THEN** the applicable generation or caption gate remains blocked and reports the missing approval or measured mismatch
