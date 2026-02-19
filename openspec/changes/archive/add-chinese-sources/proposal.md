## Problem

The AI News Collector currently only collects from English-language sources. While the system supports Chinese language filtering, there are no Chinese AI news sources configured. This limits coverage of the Chinese AI ecosystem, which is a major contributor to AI research and development, particularly in areas like:
- Agentic AI and autonomous systems
- Large language models (e.g., Baidu ERNIE, Alibaba Qwen)
- AI hardware and chips
- AI applications in Chinese tech companies

## Proposed Solution

Add three major Chinese AI news sources to the collector:
1. **36氪 (36Kr)** - Leading Chinese tech and startup media with AI coverage
2. **机器之心 (Jiqizhixin)** - Professional AI media platform focused on AI research and industry
3. **量子位 (QbitAI)** - Popular Chinese AI news platform covering trends and research

Additionally, expand keyword filtering to include Chinese equivalents of priority keywords.

## Impact

**User Impact:**
- Broader coverage of global AI news
- Access to Chinese AI research and industry developments
- Better representation of non-English perspectives on agentic AI

**System Impact:**
- 3 new RSS sources added to `NEWS_SOURCES` array
- New Chinese keywords added to default configuration
- Updated documentation with Chinese source information

**Backward Compatibility:** Fully backward compatible - existing sources and configs remain unchanged.

## Scope

| In Scope | Out of Scope |
|----------|--------------|
| Add 3 Chinese RSS sources | Web scraping for Chinese sites |
| Add Chinese keyword translations | UI changes or new features |
| Update default config to enable new sources | Email notifications |
| Update README documentation | Search functionality |

## Risks

| Risk | Mitigation |
|------|------------|
| RSS feeds may require authentication or be blocked | Use public RSS; add fallback to skip on error |
| Chinese content may have encoding issues | Ensure UTF-8 handling throughout |
| Chinese keywords may match too broadly | Use specific technical terms in Chinese |

## References

- [36氪 RSS订阅中心](https://m.36kr.com/rss-center)
- [机器之心](https://www.jiqizhixin.com)
- [量子位](https://www.qbitai.com)
