## ADDED Requirements

### Requirement: RSS Feed Collection
The system SHALL collect news articles from configured RSS feed sources.

#### Scenario: Successful RSS feed fetch
- **WHEN** the collector runs with valid RSS feed URLs
- **THEN** articles are extracted with title, link, description, and publish date

#### Scenario: RSS feed unavailable
- **WHEN** an RSS feed fails to respond within 30 seconds
- **THEN** the error is logged and other sources continue processing

### Requirement: Web Scraping Fallback
The system SHALL scrape websites that do not provide RSS feeds.

#### Scenario: Scrape article listing page
- **WHEN** a source is configured for web scraping
- **THEN** the system extracts article titles, links, and summaries from the page

#### Scenario: Scraping blocked by website
- **WHEN** a website returns 403 Forbidden or rate limits requests
- **THEN** the error is logged and the source is temporarily skipped

### Requirement: Language Filtering
The system SHALL filter articles to only include English or Chinese content.

#### Scenario: English article accepted
- **WHEN** an article's content is detected as English
- **THEN** the article is included in the collection

#### Scenario: Chinese article accepted
- **WHEN** an article's content is detected as Chinese
- **THEN** the article is included in the collection

#### Scenario: Other language rejected
- **WHEN** an article's content is detected as a language other than English or Chinese
- **THEN** the article is excluded from the collection

### Requirement: Keyword Relevance Filtering
The system SHALL prioritize articles containing relevant AI keywords.

#### Scenario: Agentic AI article prioritized
- **WHEN** an article contains keywords like "agentic AI", "autonomous agents", or "AI agents"
- **THEN** the article is included and ranked higher in relevance

#### Scenario: Developer-focused article prioritized
- **WHEN** an article discusses AI impact on developers, coding, or software development
- **THEN** the article is included and marked as developer-relevant

### Requirement: Article Deduplication
The system SHALL remove duplicate articles across sources.

#### Scenario: Same article from multiple sources
- **WHEN** the same article appears in multiple RSS feeds
- **THEN** only one copy is retained, with all source attributions preserved

#### Scenario: Similar articles detected
- **WHEN** articles have similar titles (>90% similarity)
- **THEN** they are grouped as related content
