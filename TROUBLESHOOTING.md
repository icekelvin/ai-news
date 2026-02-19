# Troubleshooting Guide

## Common Issues and Solutions

### 1. No Articles Collected

**Symptom:** Collection runs but output is empty or no HTML file generated.

**Diagnostic Steps:**
```bash
# Check logs
cat logs/collector.log

# Run manually with verbose output
npm run collect
```

**Common Causes:**
- All articles filtered by language or keyword criteria
- RSS feeds unreachable
- Network/firewall blocking requests

**Solutions:**

a) **Relax keyword filters:**
```json
// config/settings.json
{
  "keywords": {
    "priority": [
      "ai",
      "machine learning",
      "artificial intelligence"
    ]
  }
}
```

b) **Enable more sources:**
```json
{
  "sources": {
    "enabled": [
      "marktechpost",
      "towards-data-science",
      "openai-blog",
      "mit-technology-review",
      "ars-technica",
      "huggingface-blog",
      "kdnuggets",
      "ieee-spectrum"
    ]
  }
}
```

c) **Check network:**
```bash
# Test RSS feed accessibility
curl -I https://www.marktechpost.com/feed
```

---

### 2. RSS Feed Errors

**Symptom:** Logs show "Error fetching from [source]"

**HTTP 403 Forbidden:**
- Source is rate limiting
- User-Agent blocked

**Solutions:**
```typescript
// In src/collector.ts, modify headers:
headers: {
  'User-Agent': 'Mozilla/5.0 (compatible; NewsBot/1.0)'
}
```

**HTTP 404 Not Found:**
- RSS feed URL changed
- Feed discontinued

**Solutions:**
1. Visit source website to find new RSS URL
2. Update `src/config.ts` with correct URL
3. If no RSS available, switch to `type: 'scrape'`

**Timeout:**
- Increase timeout in collector configuration:
```typescript
const parser = new Parser({
  timeout: 60000  // 60 seconds
});
```

---

### 3. TypeScript Compilation Errors

**Symptom:** `npm run build` fails with type errors

**Module not found:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Type errors:**
```bash
# Check TypeScript version
npx tsc --version

# Reinstall TypeScript
npm install -D typescript@latest @types/node@latest
```

**Build from scratch:**
```bash
rm -rf dist
npm run build
```

---

### 4. Scheduled Task Not Running

**Windows Task Scheduler:**

**Check task status:**
```powershell
Get-ScheduledTask -TaskName "AI-News-Collector"
```

**Common issues:**
- Wrong working directory
- Node.js not in PATH
- Task disabled

**Fix:**
```powershell
# Remove and recreate task
Unregister-ScheduledTask -TaskName "AI-News-Collector"

$action = New-ScheduledTaskAction -Execute "C:\Program Files\nodejs\node.exe" -Argument "dist/index.js" -WorkingDirectory "D:\workspace\ai-news"
$trigger = New-ScheduledTaskTrigger -Daily -At 7am
Register-ScheduledTask -Action $action -Trigger $trigger -TaskName "AI-News-Collector"
```

**Linux Cron:**

**Check cron logs:**
```bash
grep CRON /var/log/syslog | tail -20
```

**Common issues:**
- Wrong path to Node.js
- Missing PATH environment variables

**Fix:**
```bash
# Find Node.js path
which node

# Use full path in crontab
0 7 * * * cd /home/user/ai-news && /usr/bin/node dist/index.js >> logs/cron.log 2>&1
```

---

### 5. Language Detection Issues

**Symptom:** English articles filtered out or Chinese articles missing

**Current detection:**
- Uses character-based heuristic
- Checks for Chinese characters (Unicode range)

**Improve detection:**

Install better language detection:
```bash
npm install franc
```

Update `src/collector.ts`:
```typescript
import { franc } from 'franc';

export function detectLanguage(text: string): string {
  const result = franc(text);
  // franc returns ISO 639-3 codes
  if (result === 'cmn' || result === 'yue') return 'zh';
  if (result === 'eng') return 'en';
  return 'en';
}
```

---

### 6. Output Directory Issues

**Symptom:** "ENOENT: no such file or directory" or permission denied

**Check permissions:**
```bash
# Linux/macOS
ls -la output/
chmod 755 output/

# Windows (PowerShell)
icacls output
```

**Create directory:**
```bash
mkdir -p output logs
```

**Absolute path in config:**
```json
{
  "output": {
    "directory": "/home/user/ai-news/output"
  }
}
```

---

### 7. Memory Issues with Large Collections

**Symptom:** Node.js runs out of memory

**Solutions:**

a) Reduce articles per source:
```json
{
  "output": {
    "maxArticlesPerSource": 10
  }
}
```

b) Increase Node.js memory:
```bash
node --max-old-space-size=4096 dist/index.js
```

c) Update package.json:
```json
{
  "scripts": {
    "collect": "node --max-old-space-size=4096 dist/index.js"
  }
}
```

---

### 8. Empty HTML Output

**Symptom:** HTML file generated but no articles visible

**Check:**
- Articles array is empty
- CSS not loading
- JavaScript console errors

**Debug:**
Add console logging in `src/renderer.ts`:
```typescript
export function saveDailyNews(outputDir: string, dailyNews: DailyNews): void {
  console.log('Saving daily news:', {
    date: dailyNews.date,
    articleCount: dailyNews.articles.length
  });
  // ...
}
```

---

## Debug Mode

For verbose debugging, modify `src/index.ts`:

```typescript
export async function main(): Promise<void> {
  // Enable debug logging
  process.env.DEBUG = 'true';

  const startTime = Date.now();
  log('Starting AI News Collection (DEBUG MODE)');

  try {
    const settings = loadSettings();
    console.log('Settings:', JSON.stringify(settings, null, 2));

    const articles = await collectNews(settings);
    console.log('Articles:', articles.map(a => ({
      title: a.title,
      source: a.source.id,
      relevance: a.relevanceScore
    })));

    // ...
  } catch (error) {
    console.error('Full error:', error);
    throw error;
  }
}
```

## Getting Help

1. Check logs: `logs/collector.log`
2. Review this troubleshooting guide
3. Check source availability with `curl`
4. Try with minimal config:
```json
{
  "sources": { "enabled": ["marktechpost"] },
  "keywords": { "priority": ["ai"] },
  "language": { "allowed": ["en"] }
}
```
