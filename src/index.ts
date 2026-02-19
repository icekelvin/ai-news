import * as fs from 'fs';
import * as path from 'path';
import { collectNews } from './collector';
import { saveDailyNews } from './renderer';
import { loadSettings } from './config';
import { DailyNews } from './types';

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

// Run if called directly
if (require.main === module) {
  main().catch(error => {
    log(`Fatal error: ${error}`, 'ERROR');
    process.exit(1);
  });
}
