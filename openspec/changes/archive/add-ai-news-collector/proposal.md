# Change: Add AI News Collector System

## Why
Developers need to stay updated on the rapidly evolving AI landscape, especially Agentic AI developments that directly impact how software is built. Manually checking multiple sources daily is time-consuming. An automated system that collects and organizes news in HTML format will save time and ensure no important updates are missed.

## What Changes
- **ADDED** News collection capability from curated AI news sources (RSS feeds and web scraping)
- **ADDED** Configurable scheduling system for daily refresh at customizable times
- **ADDED** HTML rendering of collected news organized by date
- **ADDED** Configuration system for managing settings (schedule time, language, sources)
- Language filtering for English and Chinese content only

## Impact
- Affected specs: `news-collector` (new), `config` (new), `scheduler` (new), `renderer` (new)
- Affected code: New Node.js/TypeScript project with npm dependencies
- Dependencies: RSS parser, HTML renderer, optional web scraper for non-RSS sources

## News Sources (Curated)

### Primary Agentic AI & Developer Sources
| Source | Type | Focus |
|--------|------|-------|
| [AI News Desk](https://ainewsdesk.app) | RSS/Scrape | Agentic AI, autonomous agents |
| [MarkTechPost](https://marktechpost.com) | RSS | ML research, multi-agent systems |
| [Towards Data Science](https://towardsdatascience.com) | RSS | Applied AI, developer tutorials |
| [OpenAI Blog](https://openai.com/blog) | RSS | Official GPT/agentic research |
| [Microsoft Azure DevBlogs](https://devblogs.microsoft.com) | RSS | Enterprise AI, modernization |
| [KDnuggets](https://kdnuggets.com) | RSS | Data science, agentic AI mastery |

### Supporting Sources
| Source | Type | Focus |
|--------|------|-------|
| [MIT Technology Review](https://technologyreview.com) | RSS | AI ethics, trends |
| [IEEE Spectrum](https://spectrum.ieee.org) | RSS | Hardware, robotics, automation |
| [Ars Technica](https://arstechnica.com) | RSS | Technical analysis |
| [Hugging Face Blog](https://huggingface.co/blog) | RSS | NLP, transformers |

### Chinese Sources
| Source | Type | Focus |
|--------|------|-------|
| 36Kr AI Channel | RSS/Scrape | Chinese AI industry news |
| Jiqizhixin (Machine Heart) | RSS | AI research in Chinese |
