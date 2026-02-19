## ADDED Requirements

### Requirement: Configuration File Schema
The system SHALL use a JSON configuration file at `config/settings.json`.

#### Scenario: Default configuration created
- **WHEN** no configuration file exists
- **THEN** a default configuration is generated with sensible defaults

#### Scenario: Configuration file loaded
- **WHEN** a valid configuration file exists
- **THEN** settings are parsed and made available to the application

### Requirement: Schedule Time Configuration
The system SHALL allow users to configure the daily collection time.

#### Scenario: Custom schedule time
- **WHEN** user sets `schedule.time` to "07:00" in configuration
- **THEN** the scheduler is configured to run at 7:00 AM daily

#### Scenario: Timezone support
- **WHEN** user specifies `schedule.timezone` as "Asia/Shanghai"
- **THEN** the schedule respects the specified timezone

### Requirement: Source Configuration
The system SHALL allow users to enable, disable, and add news sources.

#### Scenario: Enable specific sources
- **WHEN** user lists source IDs in `sources.enabled`
- **THEN** only those sources are used for collection

#### Scenario: Add custom source
- **WHEN** user adds a new source to `sources.custom` with URL and type
- **THEN** the custom source is included in collection

### Requirement: Output Configuration
The system SHALL allow users to configure output settings.

#### Scenario: Output directory configuration
- **WHEN** user sets `output.directory` to "./news"
- **THEN** HTML files are generated in the specified directory

#### Scenario: Maximum articles per source
- **WHEN** user sets `output.maxArticlesPerSource` to 10
- **THEN** no more than 10 articles per source are included per day

### Requirement: Configuration Validation
The system SHALL validate configuration values on load.

#### Scenario: Invalid schedule time format
- **WHEN** schedule time is not in HH:MM format
- **THEN** an error is logged and default "07:00" is used

#### Scenario: Missing required field
- **WHEN** a required configuration field is missing
- **THEN** an error is logged with the field name and default is applied
