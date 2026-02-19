## ADDED Requirements

### Requirement: System Scheduler Integration
The system SHALL integrate with the operating system's task scheduler.

#### Scenario: Windows Task Scheduler setup
- **WHEN** running on Windows
- **THEN** instructions are provided to configure Task Scheduler to run the collector

#### Scenario: Cron job setup
- **WHEN** running on Linux or macOS
- **THEN** a cron expression is generated based on the configured schedule time

### Requirement: Manual Execution
The system SHALL support manual triggering of news collection.

#### Scenario: Run collection manually
- **WHEN** user executes `npm run collect` or `node dist/index.js`
- **THEN** news collection runs immediately regardless of schedule

### Requirement: Execution Logging
The system SHALL log all scheduled and manual executions.

#### Scenario: Successful run logged
- **WHEN** collection completes successfully
- **THEN** log entry includes timestamp, articles collected, and output file path

#### Scenario: Failed run logged
- **WHEN** collection fails
- **THEN** log entry includes timestamp, error message, and stack trace

### Requirement: Scheduler Documentation
The system SHALL provide setup documentation for each platform.

#### Scenario: Windows setup guide
- **WHEN** user views README on Windows
- **THEN** step-by-step Task Scheduler instructions are available

#### Scenario: Unix setup guide
- **WHEN** user views README on Linux/macOS
- **THEN** crontab setup instructions with example entries are available
