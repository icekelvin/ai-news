## 1. Add Chinese News Sources
- [x] 1.1 Add 36氪 (36Kr) source definition to `NEWS_SOURCES` array in `src/config.ts`
- [x] 1.2 Add 机器之心 (Jiqizhixin) source definition to `NEWS_SOURCES` array
- [x] 1.3 Add 量子位 (QbitAI) source definition to `NEWS_SOURCES` array
- [x] 1.4 Enable new sources in default `DEFAULT_SETTINGS.sources.enabled`

## 2. Add Chinese Keywords
- [x] 2.1 Add Chinese translations for priority keywords to `DEFAULT_SETTINGS.keywords.priority`
  - 智能体 (agents), 自主智能体 (autonomous agents), AI智能体 (AI agents)
  - 大模型 (large models), 多智能体 (multi-agent)
  - 开发者 (developer), 软件开发 (software development)
  - 编程助手 (coding assistant)

## 3. Update Configuration
- [x] 3.1 Update `config/settings.json` to include new sources and keywords
- [x] 3.2 Rebuild TypeScript to generate updated `dist/` files

## 4. Testing
- [x] 4.1 Test RSS feed connectivity for each new Chinese source
- [x] 4.2 Verify Chinese language detection works correctly
- [x] 4.3 Run collection and verify Chinese articles are collected
- [x] 4.4 Check HTML output renders Chinese characters correctly

## 5. Documentation
- [x] 5.1 Update README.md with new Chinese sources in Available Sources table
- [x] 5.2 Add Chinese keyword examples to configuration documentation
