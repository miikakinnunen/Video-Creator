## ADDED Requirements

### Requirement: Storyboard scenes declare structured visual requirements
The system SHALL require every storyboard scene to declare one stable structured visual requirement while retaining prose visual description only as a creative brief.

#### Scenario: Accept generated graphic requirement
- **WHEN** a storyboard scene declares a stable requirement ID, `generated-graphic` kind, and non-empty brief with valid source/data identities when supplied
- **THEN** artifact validation accepts the visual requirement without inferring its kind from prose keywords

#### Scenario: Accept source capture or approved asset requirement
- **WHEN** a storyboard scene declares `source-capture` with known source identities or `approved-asset` with a known asset identity
- **THEN** artifact validation preserves those structured identities for downstream materialization

#### Scenario: Accept footage placeholder or typography-only requirement
- **WHEN** a storyboard scene explicitly declares `footage-placeholder` or `typography-only` with its stable identity and required details
- **THEN** artifact validation preserves the declared intent while leaving downstream fulfillment decisions to visual materialization

#### Scenario: Reject prose-only visual readiness
- **WHEN** a current-schema storyboard scene has visual prose but lacks a valid structured visual requirement
- **THEN** artifact validation reports the scene-specific malformed or missing requirement and does not treat words such as chart, map, screenshot, generated, or approved as structured readiness

### Requirement: Legacy visual requirements migrate through review
The system SHALL preserve legacy prose-only storyboards for inspection and guide callers to add structured visual requirements through normal versioned artifact mutation and approval behavior.

#### Scenario: Guide legacy storyboard migration
- **WHEN** a legacy storyboard lacks structured visual requirements
- **THEN** the system reports each affected scene and may propose migration values without activating those values or claiming they were approved

#### Scenario: Migrated requirements require current approval
- **WHEN** proposed or manually authored structured visual requirements are accepted into the storyboard
- **THEN** the artifact version and hash advance and downstream callers require a current storyboard approval bound to the changed content

#### Scenario: Failed migration preserves previous artifact
- **WHEN** a migration candidate has unknown sources, invalid asset identities, duplicate requirement IDs, or malformed kind-specific details
- **THEN** the system rejects the candidate and preserves the previous readable artifact version

