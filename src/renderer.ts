import * as fs from 'fs';
import * as path from 'path';
import { Article, DailyNews } from './types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getLanguageFlag(lang: string): string {
  switch (lang) {
    case 'zh':
      return '🇨🇳';
    case 'en':
    default:
      return '🇬🇧';
  }
}

function renderArticleCard(article: Article): string {
  const sourceDisplay = article.source.name.includes(',')
    ? article.source.name
    : `<a href="${article.source.url}" target="_blank">${escapeHtml(article.source.name)}</a>`;

  const keywordTags = article.keywords.length > 0
    ? `<div class="keywords">${article.keywords.map(k => `<span class="keyword">${escapeHtml(k)}</span>`).join('')}</div>`
    : '';

  return `
    <article class="article-card">
      <div class="article-header">
        <span class="language-flag">${getLanguageFlag(article.language)}</span>
        <span class="relevance-score" title="Relevance Score">Score: ${article.relevanceScore}</span>
      </div>
      <h2 class="article-title">
        <a href="${escapeHtml(article.link)}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(article.title)}
        </a>
      </h2>
      <p class="article-description">${escapeHtml(article.description)}</p>
      ${keywordTags}
      <div class="article-meta">
        <span class="source">Source: ${sourceDisplay}</span>
        <span class="timestamp">${formatTime(article.pubDate)}</span>
      </div>
    </article>
  `;
}

function getStyles(): string {
  return `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      line-height: 1.6;
      color: #333;
      background-color: #f5f5f5;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px 20px;
      margin-bottom: 30px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    header h1 {
      font-size: 2.5rem;
      margin-bottom: 10px;
    }

    header .date {
      font-size: 1.2rem;
      opacity: 0.9;
    }

    .stats {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      display: flex;
      justify-content: space-around;
      flex-wrap: wrap;
      gap: 20px;
    }

    .stat {
      text-align: center;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: bold;
      color: #667eea;
    }

    .stat-label {
      font-size: 0.9rem;
      color: #666;
    }

    .navigation {
      display: flex;
      justify-content: space-between;
      margin-bottom: 30px;
      gap: 20px;
    }

    .navigation a {
      display: inline-flex;
      align-items: center;
      padding: 12px 24px;
      background: white;
      color: #667eea;
      text-decoration: none;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      transition: all 0.2s ease;
    }

    .navigation a:hover {
      background: #667eea;
      color: white;
      transform: translateY(-2px);
    }

    .articles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 25px;
    }

    .article-card {
      background: white;
      border-radius: 12px;
      padding: 25px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .article-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 5px 20px rgba(0,0,0,0.1);
    }

    .article-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .language-flag {
      font-size: 1.2rem;
    }

    .relevance-score {
      font-size: 0.8rem;
      color: #888;
      background: #f0f0f0;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .article-title {
      font-size: 1.2rem;
      margin-bottom: 12px;
      line-height: 1.4;
    }

    .article-title a {
      color: #333;
      text-decoration: none;
    }

    .article-title a:hover {
      color: #667eea;
    }

    .article-description {
      color: #666;
      font-size: 0.95rem;
      margin-bottom: 15px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .keywords {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 15px;
    }

    .keyword {
      background: linear-gradient(135deg, #667eea20 0%, #764ba220 100%);
      color: #667eea;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .article-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
      color: #888;
      border-top: 1px solid #eee;
      padding-top: 15px;
      margin-top: auto;
    }

    .source a {
      color: #667eea;
      text-decoration: none;
    }

    .source a:hover {
      text-decoration: underline;
    }

    footer {
      text-align: center;
      padding: 30px 20px;
      margin-top: 40px;
      color: #888;
      font-size: 0.9rem;
    }

    @media (max-width: 768px) {
      .container {
        padding: 15px;
      }

      header h1 {
        font-size: 1.8rem;
      }

      .articles-grid {
        grid-template-columns: 1fr;
      }

      .navigation {
        flex-direction: column;
      }

      .stats {
        flex-direction: column;
        align-items: center;
      }
    }
  `;
}

export function renderDailyPage(dailyNews: DailyNews, previousDate?: string, nextDate?: string): string {
  const articlesHtml = dailyNews.articles.map(renderArticleCard).join('\n');

  const navLinks: string[] = [];
  if (previousDate) {
    navLinks.push(`<a href="${previousDate}.html">← Previous Day</a>`);
  }
  navLinks.push(`<a href="index.html">🏠 Index</a>`);
  if (nextDate) {
    navLinks.push(`<a href="${nextDate}.html">Next Day →</a>`);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI News - ${dailyNews.date}</title>
  <style>${getStyles()}</style>
</head>
<body>
  <header>
    <div class="container">
      <h1>🤖 AI News Digest</h1>
      <p class="date">${formatDate(new Date(dailyNews.date))}</p>
    </div>
  </header>

  <main class="container">
    <div class="stats">
      <div class="stat">
        <div class="stat-value">${dailyNews.articles.length}</div>
        <div class="stat-label">Articles</div>
      </div>
      <div class="stat">
        <div class="stat-value">${new Set(dailyNews.articles.map(a => a.source.name.split(',')[0])).size}</div>
        <div class="stat-label">Sources</div>
      </div>
      <div class="stat">
        <div class="stat-value">${formatTime(dailyNews.generatedAt)}</div>
        <div class="stat-label">Generated</div>
      </div>
    </div>

    <nav class="navigation">
      ${navLinks.join('')}
    </nav>

    <section class="articles-grid">
      ${articlesHtml}
    </section>
  </main>

  <footer>
    <p>Generated by AI News Collector | ${dailyNews.generatedAt.toISOString()}</p>
  </footer>
</body>
</html>`;
}

export function renderIndexPage(dates: string[]): string {
  const datesList = dates.map(date => {
    const formattedDate = formatDate(new Date(date));
    const articleCount = '(click to view)';
    return `
      <li class="date-item">
        <a href="${date}.html">
          <span class="date-link">${formattedDate}</span>
          <span class="date-count">${articleCount}</span>
        </a>
      </li>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI News Archive</title>
  <style>
    ${getStyles()}

    .archive-list {
      list-style: none;
      padding: 0;
    }

    .date-item {
      margin-bottom: 15px;
    }

    .date-item a {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 25px;
      background: white;
      border-radius: 8px;
      text-decoration: none;
      color: #333;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      transition: all 0.2s ease;
    }

    .date-item a:hover {
      background: #667eea;
      color: white;
      transform: translateX(5px);
    }

    .date-link {
      font-weight: 500;
      font-size: 1.1rem;
    }

    .date-count {
      color: #888;
      font-size: 0.9rem;
    }

    .date-item a:hover .date-count {
      color: rgba(255,255,255,0.8);
    }
  </style>
</head>
<body>
  <header>
    <div class="container">
      <h1>🤖 AI News Archive</h1>
      <p class="date">Browse all collected news</p>
    </div>
  </header>

  <main class="container">
    <div class="stats">
      <div class="stat">
        <div class="stat-value">${dates.length}</div>
        <div class="stat-label">Days Collected</div>
      </div>
    </div>

    <section>
      <ul class="archive-list">
        ${datesList}
      </ul>
    </section>
  </main>

  <footer>
    <p>AI News Collector Archive</p>
  </footer>
</body>
</html>`;
}

export function saveDailyNews(outputDir: string, dailyNews: DailyNews): void {
  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Save daily file
  const filename = `${dailyNews.date}.html`;
  const filepath = path.join(outputDir, filename);
  const html = renderDailyPage(dailyNews);
  fs.writeFileSync(filepath, html, 'utf-8');
  console.log(`Saved: ${filepath}`);

  // Update index
  updateIndex(outputDir);
}

export function updateIndex(outputDir: string): void {
  const files = fs.readdirSync(outputDir)
    .filter(f => f.endsWith('.html') && f !== 'index.html')
    .map(f => f.replace('.html', ''))
    .sort((a, b) => b.localeCompare(a)); // Most recent first

  const indexHtml = renderIndexPage(files);
  const indexPath = path.join(outputDir, 'index.html');
  fs.writeFileSync(indexPath, indexHtml, 'utf-8');
  console.log(`Updated index: ${indexPath}`);
}
