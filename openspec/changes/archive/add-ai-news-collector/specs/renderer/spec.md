## ADDED Requirements

### Requirement: Daily HTML File Generation
The system SHALL generate one HTML file per day containing collected news.

#### Scenario: Generate daily file
- **WHEN** collection completes for a given day
- **THEN** an HTML file named `YYYY-MM-DD.html` is created in the output directory

#### Scenario: File naming convention
- **WHEN** collection runs on February 15, 2026
- **THEN** the output file is named `2026-02-15.html`

### Requirement: HTML Template Structure
The system SHALL use a consistent HTML template for all generated files.

#### Scenario: Page structure
- **WHEN** an HTML file is generated
- **THEN** it includes a header, date display, article sections, and footer

#### Scenario: Article card layout
- **WHEN** an article is rendered
- **THEN** it displays title, source, timestamp, summary, and link to original

### Requirement: Responsive Styling
The system SHALL generate HTML with responsive CSS for various screen sizes.

#### Scenario: Desktop viewing
- **WHEN** HTML is viewed on desktop browser
- **THEN** articles display in a multi-column grid layout

#### Scenario: Mobile viewing
- **WHEN** HTML is viewed on mobile device
- **THEN** articles display in a single-column stacked layout

### Requirement: Source Attribution
The system SHALL include source attribution for each article.

#### Scenario: Source link displayed
- **WHEN** an article is rendered
- **THEN** the source name and a link to the original article are displayed

#### Scenario: Multiple sources noted
- **WHEN** an article was found in multiple sources
- **THEN** all source attributions are listed

### Requirement: Navigation Between Days
The system SHALL provide navigation between daily news files.

#### Scenario: Previous day link
- **WHEN** a daily file is generated
- **THEN** a link to the previous day's file is included (if exists)

#### Scenario: Next day link
- **WHEN** viewing a past day's file
- **THEN** a link to the next day's file is included (if exists)

### Requirement: Index Page Generation
The system SHALL generate an index page listing all available daily files.

#### Scenario: Index page created
- **WHEN** collection runs
- **THEN** an `index.html` is updated with links to all daily files

#### Scenario: Index sorted by date
- **WHEN** the index page displays daily files
- **THEN** files are sorted with most recent first
