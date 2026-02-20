# AI News Collector

Automated daily news collection system focused on **Agentic AI**, **Autonomous Agents**, and their impact on developers. Collects news from curated sources and generates organized HTML files.

## Features

- **RSS-first collection** from 11 curated AI news sources (English + Chinese)
- **Language filtering** - English and Chinese content only
- **Keyword relevance scoring** - Prioritizes agentic AI and developer-focused content
- **Deduplication** - Removes duplicate articles across sources
- **Beautiful HTML output** - Responsive design with dark-mode-friendly styling
- **Daily organization** - One HTML file per day with archive index
- **Configurable scheduling** - Set your preferred collection time

## Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

```bash
# Clone or navigate to the project directory
cd ai-news

# Install dependencies
npm install

# Build TypeScript
npm run build
```

### Run Collection

```bash
# One-time collection (default)
npm run collect

# Or using npx
node dist/index.js

# Run as scheduled daemon
node dist/index.js --schedule
```

### Command-Line Options

```bash
node dist/index.js [options]

Options:
  --schedule    Run as scheduled daemon (respects config/settings.json schedule)
  --once        Run collection once immediately (default behavior)
  --help, -h    Show help message
```

**Examples:**
```bash
# Run once immediately
npm run collect

# Run as scheduled daemon
npm run start -- --schedule

# Show help
node dist/index.js --help
```

### View Results

Open `output/index.html` in your browser to see the archive of collected news.

## Configuration

Edit `config/settings.json` to customize:

```json
{
  "schedule": {
    "time": "07:00",
    "timezone": "local"
  },
  "language": {
    "allowed": ["en", "zh"]
  },
  "sources": {
    "enabled": [
      "marktechpost",
      "towards-data-science",
      "openai-blog",
      "mit-technology-review",
      "ars-technica",
      "huggingface-blog",
      "kdnuggets",
      "36kr",
      "jiqizhixin",
      "qbitai"
    ]
  },
  "output": {
    "directory": "./output",
    "maxArticlesPerSource": 15
  },
  "keywords": {
    "priority": [
      "agentic ai",
      "autonomous agents",
      "ai agents",
      "developer",
      "software development",
      "智能体",
      "自主智能体",
      "开发者"
    ]
  }
}
```

### Configuration Options

| Option | Description | Default |
|--------|-------------|---------|
| `schedule.time` | Daily collection time (HH:MM format) | `07:00` |
| `schedule.timezone` | Timezone for schedule | `local` |
| `language.allowed` | Allowed languages (ISO 639-1 codes) | `["en", "zh"]` |
| `sources.enabled` | List of source IDs to use | All sources |
| `output.directory` | Where to save HTML files | `./output` |
| `output.maxArticlesPerSource` | Max articles per source per day | `15` |
| `keywords.priority` | Keywords for relevance scoring | See defaults |

### Available Sources

#### English Sources

| ID | Name | Type |
|----|------|------|
| `marktechpost` | MarkTechPost | RSS |
| `towards-data-science` | Towards Data Science | RSS |
| `openai-blog` | OpenAI Blog | RSS |
| `mit-technology-review` | MIT Technology Review | RSS |
| `ars-technica` | Ars Technica | RSS |
| `huggingface-blog` | Hugging Face Blog | RSS |
| `kdnuggets` | KDnuggets | RSS |
| `ieee-spectrum` | IEEE Spectrum | RSS |

#### Chinese Sources (中文来源)

| ID | Name | Type |
|----|------|------|
| `36kr` | 36氪 (36Kr) | RSS |
| `jiqizhixin` | 机器之心 (Jiqizhixin) | RSS |
| `qbitai` | 量子位 (QbitAI) | RSS |

## Setting Up Daily Scheduling

The AI News Collector supports two scheduling approaches:

### Option 1: Built-in Scheduling (Recommended)

The system includes built-in scheduling that respects your `config/settings.json` configuration.

**Configuration:**
```json
{
  "schedule": {
    "time": "07:00",
    "timezone": "local"
  }
}
```

**Timezone Options:**
- `"local"` - Use system timezone (default)
- `"UTC"` - Use UTC timezone
- IANA identifier - Use specific timezone (e.g., `"America/New_York"`, `"Europe/London"`)

**Running:**
```bash
# Start scheduled daemon
node dist/index.js --schedule

# Or via npm
npm run start -- --schedule
```

**Process Management:**

For production use, consider running with a process manager:

**Using PM2:**
```bash
# Install PM2 globally
npm install -g pm2

# Start scheduled collection
pm2 start dist/index.js --name ai-news -- --schedule

# View logs
pm2 logs ai-news

# Stop
pm2 stop ai-news
```

**Using systemd (Linux):**
```ini
# /etc/systemd/system/ai-news.service
[Unit]
Description=AI News Collector
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/ai-news
ExecStart=/usr/bin/node dist/index.js --schedule
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

**Graceful Shutdown:**
- Press `Ctrl+C` to stop the daemon
- The system will complete any in-progress collection before exiting

### Option 2: External Schedulers

You can also use external schedulers for more control:

#### Windows Task Scheduler

For one-time execution via external scheduler:

1. Open **Task Scheduler** from Start Menu
2. Click **Create Basic Task**
3. Name: `AI News Collector`
4. Trigger: **Daily** at your preferred time
5. Action: **Start a program**
   - Program: `node.exe` (full path, e.g., `C:\Program Files\nodejs\node.exe`)
   - Arguments: `dist/index.js`
   - Start in: `D:\workspace\ai-news` (your project path)
6. Click **Finish**

**PowerShell alternative:**
```powershell
$action = New-ScheduledTaskAction -Execute "node.exe" -Argument "dist/index.js" -WorkingDirectory "D:\workspace\ai-news"
$trigger = New-ScheduledTaskTrigger -Daily -At 7am
Register-ScheduledTask -Action $action -Trigger $trigger -TaskName "AI-News-Collector" -Description "Daily AI news collection"
```

### Linux/macOS Cron

1. Open crontab:
   ```bash
   crontab -e
   ```

2. Add this line for 7:00 AM daily:
   ```bash
   0 7 * * * cd /path/to/ai-news && /usr/bin/node dist/index.js >> logs/cron.log 2>&1
   ```

3. Save and exit

**Crontab format:** `minute hour day-of-month month day-of-week command`

Examples:
- `0 7 * * *` - Every day at 7:00 AM
- `30 8 * * 1-5` - Weekdays at 8:30 AM
- `0 */6 * * *` - Every 6 hours

## Project Structure

```
ai-news/
├── config/
│   └── settings.json      # Configuration file
├── dist/                  # Compiled JavaScript
├── logs/
│   └── collector.log      # Execution logs
├── output/
│   ├── index.html         # Archive index
│   └── YYYY-MM-DD.html    # Daily news files
├── src/
│   ├── index.ts           # Main entry point
│   ├── collector.ts       # News collection logic
│   ├── config.ts          # Configuration loader
│   ├── renderer.ts        # HTML generation
│   └── types.ts           # TypeScript types
├── package.json
└── tsconfig.json
```

## Logs

Execution logs are saved to `logs/collector.log` with timestamps:

```
[2026-02-15T07:00:00.000Z] [INFO] Starting AI News Collection
[2026-02-15T07:00:01.234Z] [INFO] Loaded settings: 7 sources enabled
[2026-02-15T07:00:05.678Z] [INFO] Collected 45 relevant articles
[2026-02-15T07:00:06.890Z] [INFO] Collection complete in 6890ms
```

## Troubleshooting

### "No articles collected"

**Causes:**
- All articles filtered out by language or keywords
- RSS feeds temporarily unavailable
- Network connectivity issues

**Solutions:**
1. Check logs in `logs/collector.log`
2. Verify network connectivity
3. Try running manually: `npm run collect`
4. Lower keyword thresholds in config

### "Cannot find module 'rss-parser'"

**Solution:**
```bash
npm install
```

### "TypeScript compilation errors"

**Solution:**
```bash
# Reinstall dev dependencies
npm install -D typescript @types/node

# Clean and rebuild
rm -rf dist node_modules
npm install
npm run build
```

### "RSS feed returns 403 Forbidden"

**Causes:**
- Rate limiting by the source
- User-Agent blocked

**Solutions:**
1. Wait and retry later
2. Check if source still provides RSS
3. Reduce `maxArticlesPerSource` to lower load

### "HTML files not generated"

**Causes:**
- No articles passed filters
- Output directory permissions

**Solutions:**
1. Check `output/` directory exists and is writable
2. Review logs for errors
3. Verify articles are being collected

### "Language detection incorrect"

**Solution:**
The system uses a simple heuristic based on character detection. For more accurate detection, you can modify the `detectLanguage` function in `src/collector.ts` to use a more sophisticated library.

## Development

### Build

```bash
npm run build
```

### Run in Development

```bash
npm run dev
```

### Modify Sources

Edit `src/config.ts` to add or modify news sources:

```typescript
{
  id: 'my-source',
  name: 'My Source',
  url: 'https://example.com',
  rssUrl: 'https://example.com/feed',
  type: 'rss'
}
```

## License

MIT
