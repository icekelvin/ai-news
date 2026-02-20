<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run build          # Compile TypeScript (tsc)
npm run dev            # Run directly with ts-node (no build)
npm run collect        # Run once: node dist/index.js
npm run start          # Build + collect

# Execution modes
node dist/index.js              # One-time execution (default)
node dist/index.js --schedule   # Scheduled daemon mode
node dist/index.js --help       # Show CLI options

# Testing
npm test               # Run all tests (Jest)
npm run test:watch     # Watch mode
npm run test:coverage  # Coverage report → coverage/

# Test specific modules
npm test -- --testPathPattern=scheduler
npm test -- --testPathPattern=config
```

## Architecture Overview

**Pipeline**: Configuration → Collection → Processing → Output

### Data Flow

1. **Configuration** (`src/config.ts`)
   - Loads `config/settings.json` (creates defaults if missing)
   - Validates time format (HH:MM) and timezone (IANA/local/UTC)
   - 11 curated sources: 8 English RSS, 3 Chinese RSS

2. **Collection** (`src/collector.ts`)
   - RSS parsing via `rss-parser` (30s timeout)
   - Web scraping via Cheerio for non-RSS sources
   - Up to 15 articles per source (configurable)

3. **Processing** (`src/collector.ts`)
   - Language detection: Chinese character ratio >10% = 'zh', else 'en'
   - Relevance scoring: title matches ×3, description ×1
   - Deduplication: Levenshtein distance >80% similarity
   - Filter: Must have score >0 OR matched keywords

4. **Output** (`src/renderer.ts`)
   - Daily HTML: `output/YYYY-MM-DD.html`
   - Archive index: `output/index.html`
   - Embedded responsive CSS, no external dependencies

### Key Data Structures

```typescript
// Core article (src/types.ts)
interface Article {
  title, link, description, pubDate, source;
  language: 'en' | 'zh';
  keywords: string[];        // Matched priority keywords
  relevanceScore: number;    // Weighted score
}

// Configuration (src/types.ts)
interface Settings {
  schedule: { time: string; timezone: string; };
  language: { allowed: string[]; };
  sources: { enabled: string[]; };
  output: { directory: string; maxArticlesPerSource: number; };
  keywords: { priority: string[]; };
}
```

## Scheduling System

**Library**: `node-cron` for cron-based execution

**Implementation** (`src/scheduler.ts`):
- Converts HH:MM → cron: `${minutes} ${hours} * * *`
- Timezone support: 'local', 'UTC', IANA identifiers (e.g., 'America/New_York')
- Next run time calculation (handles "tomorrow" if time passed)
- Graceful shutdown: `shutdown()` stops cron job cleanly

**Execution**:
- `--schedule` flag → daemon mode (respects config schedule)
- Default → one-time execution (backward compatible)
- Graceful shutdown: SIGINT/SIGTERM handlers

## Technical Decisions

### Language Detection
Simple heuristic: Chinese character ratio >10% of text length. Fast but imperfect.

### Deduplication
O(n²) Levenshtein distance comparison. Acceptable for daily volumes (<500 articles). Merges sources for duplicates (e.g., "Source1, Source2").

### Relevance Scoring
Keyword matching with weights: title=3×, description=1×. Filter: score>0 OR keywords present.

### Error Handling
- Source-level: Individual failures return [], collection continues
- Process-level: Top-level catch logs and re-throws
- File writes: Silent failures (try-catch with empty catch)

## Testing

**Framework**: Jest with ts-jest

**31 tests across 3 suites**:
- `tests/config.test.ts` - Timezone/time validation (10 tests)
- `tests/scheduler.test.ts` - Cron logic, scheduling (14 tests)
- `tests/cli.integration.test.ts` - CLI parsing, execution modes (7 tests)

**Patterns**:
- `node-cron` mocked in scheduler tests
- CLI tests use `child_process.exec` with 10-15s timeouts
- Coverage reports: `coverage/lcov-report/index.html`

## Configuration

**Location**: `config/settings.json`

**Validation** (with fallbacks):
- Time format: Regex `/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/`
- Timezone: Try `Intl.DateTimeFormat`, fallback to UTC on error
- Missing sections: Merge with defaults

**Defaults**:
```json
{
  "schedule": { "time": "07:00", "timezone": "local" },
  "language": { "allowed": ["en", "zh"] },
  "output": { "directory": "./output", "maxArticlesPerSource": 15 }
}
```

## File Paths

All paths relative to project root:
- Config: `config/settings.json`
- Source: `src/**/*.ts`
- Output: `output/**/*.html`
- Logs: `logs/collector.log`
- Compiled: `dist/**/*.js`

## Dependencies

**Production**: `rss-parser` (feeds), `cheerio` (HTML), `node-cron` (scheduling), `langdetect` (unused - custom heuristic instead)

**Dev**: `typescript`, `ts-node`, `jest`, `ts-jest`, `@types/*`

## Logs

**Format**: `[ISO_TIMESTAMP] [LEVEL] Message`

**Output**: Console + `logs/collector.log`

**Log directory**: Auto-created if missing

## Making Changes

1. **Config changes**: Edit `config/settings.json` directly (no rebuild)
2. **Add sources**: Edit `NEWS_SOURCES` array in `src/config.ts` → rebuild
3. **Logic changes**: Edit module → `npm run build` → test
4. **Test changes**: Add to `tests/*.test.ts` → `npm test`

## Debugging

- Check logs: `logs/collector.log`
- Verbose output: All operations log with timestamps
- Source errors: Logged but don't stop collection
- Test coverage: `npm run test:coverage` → open `coverage/lcov-report/index.html`
