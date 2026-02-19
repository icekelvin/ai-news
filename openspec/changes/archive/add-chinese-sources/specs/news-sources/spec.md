## MODIFIED Requirements

### Requirement: News Source Definitions
The system SHALL support Chinese-language AI news sources in the `NEWS_SOURCES` configuration.

#### Scenario: Add 36Kr source
- **WHEN** the system initializes news sources
- **THEN** 36氪 (36Kr) is available with RSS feed URL `https://36kr.com/feed`

#### Scenario: Add Jiqizhixin source
- **WHEN** the system initializes news sources
- **THEN** 机器之心 (Jiqizhixin) is available with RSS feed URL `https://www.jiqizhixin.com/rss`

#### Scenario: Add QbitAI source
- **WHEN** the system initializes news sources
- **THEN** 量子位 (QbitAI) is available with RSS feed URL `https://www.qbitai.com/feed`

### Requirement: Chinese Keyword Support
The system SHALL include Chinese-language keywords in the default priority keyword list.

#### Scenario: Chinese agent keywords
- **WHEN** filtering articles by keywords
- **THEN** articles containing "智能体", "自主智能体", "AI智能体" match for relevance scoring

#### Scenario: Chinese development keywords
- **WHEN** filtering articles by keywords
- **THEN** articles containing "开发者", "软件开发", "编程助手" match for relevance scoring

#### Scenario: Chinese AI keywords
- **WHEN** filtering articles by keywords
- **THEN** articles containing "大模型", "多智能体" match for relevance scoring

### Requirement: Source Enablement
Chinese news sources SHALL be included in the default enabled sources list.

#### Scenario: New installations include Chinese sources
- **WHEN** a fresh installation creates default settings
- **THEN** the enabled sources list includes `36kr`, `jiqizhixin`, and `qbitai`

#### Scenario: Existing installations unchanged
- **WHEN** an existing `config/settings.json` exists
- **THEN** the new sources are NOT automatically enabled (user must manually add them)
