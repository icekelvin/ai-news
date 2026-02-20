import * as fs from 'fs';
import * as path from 'path';
import { collectNews } from './collector';
import { saveDailyNews } from './renderer';
import { loadSettings, getTimezoneDisplay } from './config';
import { scheduleCollection, shutdown, formatNextRunTime } from './scheduler';
import { DailyNews } from './types';

interface CliArgs {
  schedule: boolean;
  once: boolean;
  help: boolean;
}

function parseArgs(): CliArgs {
  const args = process.argv.slice(2);
  return {
    schedule: args.includes('--schedule'),
    once: args.includes('--once'),
    help: args.includes('--help') || args.includes('-h')
  };
}

function showHelp(): void {
  console.log(`
AI News Collector - Automated AI news aggregation

Usage:
  node dist/index.js [options]

Options:
  --schedule    Run as scheduled daemon (respects config/settings.json schedule)
  --once        Run collection once immediately (default behavior)
  --help, -h    Show this help message

Examples:
  # Run once immediately (default)
  node dist/index.js
  npm run collect

  # Run as scheduled daemon
  node dist/index.js --schedule
  npm run start -- --schedule

Configuration:
  Edit config/settings.json to customize:
  - schedule.time: Daily collection time (HH:MM format)
  - schedule.timezone: Timezone ('local', 'UTC', or IANA identifier)
  - sources.enabled: List of news sources to collect from
  - keywords.priority: Keywords for relevance scoring

For more information, see README.md
`);
}

function getLogFilePath(): string {
  const logDir = path.join(process.cwd(), 'logs');
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
  return path.join(logDir, 'collector.log');
}

export function log(message: string, level: 'INFO' | 'ERROR' | 'WARN' = 'INFO'): void {
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] [${level}] ${message}`;

  console.log(logLine);

  try {
    const logPath = getLogFilePath();
    fs.appendFileSync(logPath, logLine + '\n', 'utf-8');
  } catch {
    // Silently fail if log file cannot be written
  }
}

export async function main(): Promise<void> {
  const startTime = Date.now();
  log('Starting AI News Collection');

  try {
    // Load settings
    const settings = loadSettings();
    log(`Loaded settings: ${settings.sources.enabled.length} sources enabled`);

    // Collect news
    const articles = await collectNews(settings);
    log(`Collected ${articles.length} relevant articles`);

    if (articles.length === 0) {
      log('No articles collected, skipping output generation', 'WARN');
      return;
    }

    // Generate output
    const today = new Date().toISOString().split('T')[0];
    const dailyNews: DailyNews = {
      date: today,
      articles,
      generatedAt: new Date()
    };

    const outputPath = path.resolve(settings.output.directory);
    saveDailyNews(outputPath, dailyNews);

    const elapsed = Date.now() - startTime;
    log(`Collection complete in ${elapsed}ms. Output: ${outputPath}/${today}.html`);
    log(`Stats: ${articles.length} articles, ${new Set(articles.map(a => a.source.id)).size} sources`);

  } catch (error) {
    log(`Collection failed: ${error}`, 'ERROR');
    throw error;
  }
}

async function runScheduled(): Promise<void> {
  const settings = loadSettings();

  log('Starting in scheduled mode');
  const tzDisplay = getTimezoneDisplay(settings.schedule.timezone);
  log(`Schedule: ${settings.schedule.time} ${tzDisplay}`);

  // Schedule the collection
  const success = scheduleCollection(settings.schedule, main);

  if (!success) {
    log('Failed to create scheduled job', 'ERROR');
    process.exit(1);
  }

  // Setup graceful shutdown
  const shutdownHandler = (signal: string) => {
    log(`\nReceived ${signal}, shutting down gracefully...`);
    shutdown();
    log('Goodbye!');
    process.exit(0);
  };

  process.on('SIGINT', () => shutdownHandler('SIGINT'));
  process.on('SIGTERM', () => shutdownHandler('SIGTERM'));

  log('Scheduled mode active. Press Ctrl+C to stop.');
}

async function runOnce(): Promise<void> {
  await main();
}

// Run if called directly
if (require.main === module) {
  const args = parseArgs();

  if (args.help) {
    showHelp();
    process.exit(0);
  }

  if (args.schedule) {
    runScheduled().catch(error => {
      log(`Fatal error in scheduled mode: ${error}`, 'ERROR');
      shutdown();
      process.exit(1);
    });
  } else {
    // Default: run once
    runOnce().catch(error => {
      log(`Fatal error: ${error}`, 'ERROR');
      process.exit(1);
    });
  }
}
