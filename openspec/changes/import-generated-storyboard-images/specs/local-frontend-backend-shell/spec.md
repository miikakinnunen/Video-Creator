## ADDED Requirements

### Requirement: Editorial review imports and previews generated scene images

The default local shell SHALL expose a typed project-local generated-result import action and scene-bound pending previews from the editorial workflow. Storyboard review SHALL let the operator confirm included candidates with approval or exclude individual candidates. Image processing and recovery SHALL remain visible independently of editorial approval.

#### Scenario: Import without selecting files
- **WHEN** the operator selects Import generated results for the current project
- **THEN** the default backend uses the documented project-local handoff and the UI presents the import result without requiring pasted JSON, folder selection or individual uploads

#### Scenario: Review the proposed image
- **WHEN** a current result contains a candidate image for a scene
- **THEN** the operator can preview the image and its framing, see its generated origin and include or exclude it before confirming in storyboard review

#### Scenario: Show approval and attachment separately
- **WHEN** approval succeeds but candidates await reconciliation, are still being processed or need retry
- **THEN** the workspace shows the saved approval and current image outcomes, routes the operator to the relevant recovery, and only claims image readiness for verified current assignments

#### Scenario: Refresh workflow after attachment
- **WHEN** attachment succeeds
- **THEN** the shell refreshes current scene image and workflow evidence and normal render preparation consumes the assignment

#### Scenario: Continue an existing manual workflow
- **WHEN** the operator imports pasted editorial JSON or uses manual image attachment, replacement or framing
- **THEN** those existing controls work under their existing authority, and late responses from another project or result do not change the current context
