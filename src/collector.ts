import Parser from 'rss-parser';
import * as cheerio from 'cheerio';
import { Article, NewsSource, Settings } from './types';
import { getEnabledSources } from './config';

const parser = new Parser({
  timeout: 30000,
  headers: {
    'User-Agent': 'AI-News-Collector/1.0'
  }
});

export function detectLanguage(text: string): string {
  try {
    // Simple language detection based on Chinese characters
    const chineseRegex = /[\u4e00-\u9fff]/g;
    const chineseMatches = text.match(chineseRegex);
    if (chineseMatches && chineseMatches.length > text.length * 0.1) {
      return 'zh';
    }
    return 'en';
  } catch {
    return 'en';
  }
}

export function extractKeywords(text: string, priorityKeywords: string[]): string[] {
  const lowerText = text.toLowerCase();
  const found: string[] = [];

  for (const keyword of priorityKeywords) {
    if (lowerText.includes(keyword.toLowerCase())) {
      found.push(keyword);
    }
  }

  return found;
}

export function calculateRelevanceScore(article: { title: string; description: string }, keywords: string[]): number {
  const text = `${article.title} ${article.description}`.toLowerCase();
  let score = 0;

  for (const keyword of keywords) {
    const lowerKeyword = keyword.toLowerCase();
    const titleMatches = (article.title.toLowerCase().match(new RegExp(lowerKeyword, 'g')) || []).length;
    const descMatches = (article.description.toLowerCase().match(new RegExp(lowerKeyword, 'g')) || []).length;

    score += titleMatches * 3 + descMatches;
  }

  return score;
}

export async function fetchFromRSS(source: NewsSource, maxArticles: number): Promise<Article[]> {
  if (!source.rssUrl) {
    console.log(`No RSS URL for ${source.name}, skipping`);
    return [];
  }

  try {
    console.log(`Fetching from ${source.name} RSS...`);
    const feed = await parser.parseURL(source.rssUrl);

    const articles: Article[] = feed.items.slice(0, maxArticles).map(item => ({
      title: item.title || 'Untitled',
      link: item.link || '',
      description: item.contentSnippet || item.summary || '',
      pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
      source,
      language: 'en',
      keywords: [],
      relevanceScore: 0
    }));

    console.log(`Fetched ${articles.length} articles from ${source.name}`);
    return articles;
  } catch (error) {
    console.error(`Error fetching from ${source.name}:`, error);
    return [];
  }
}

export async function fetchFromWeb(source: NewsSource, maxArticles: number): Promise<Article[]> {
  try {
    console.log(`Scraping ${source.name}...`);
    const response = await fetch(source.url, {
      headers: {
        'User-Agent': 'AI-News-Collector/1.0'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const articles: Article[] = [];
    $('article, .post, .news-item, [class*="article"]').slice(0, maxArticles).each((_, el) => {
      const $el = $(el);
      const title = $el.find('h1, h2, h3, .title, [class*="title"]').first().text().trim();
      const link = $el.find('a').first().attr('href') || '';
      const description = $el.find('p, .summary, .excerpt, [class*="summary"]').first().text().trim();

      if (title && link) {
        articles.push({
          title,
          link: link.startsWith('http') ? link : `${source.url}${link}`,
          description,
          pubDate: new Date(),
          source,
          language: 'en',
          keywords: [],
          relevanceScore: 0
        });
      }
    });

    console.log(`Scraped ${articles.length} articles from ${source.name}`);
    return articles;
  } catch (error) {
    console.error(`Error scraping ${source.name}:`, error);
    return [];
  }
}

export function filterByLanguage(articles: Article[], allowedLanguages: string[]): Article[] {
  return articles.filter(article => {
    const lang = detectLanguage(`${article.title} ${article.description}`);
    article.language = lang;
    return allowedLanguages.includes(lang);
  });
}

export function filterAndScoreArticles(articles: Article[], priorityKeywords: string[]): Article[] {
  return articles
    .map(article => {
      article.keywords = extractKeywords(`${article.title} ${article.description}`, priorityKeywords);
      article.relevanceScore = calculateRelevanceScore(article, priorityKeywords);
      return article;
    })
    .filter(article => article.relevanceScore > 0 || article.keywords.length > 0)
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
}

export function deduplicateArticles(articles: Article[]): Article[] {
  const seen = new Map<string, Article>();

  for (const article of articles) {
    const normalizedTitle = article.title.toLowerCase().replace(/[^a-z0-9]/g, '');

    let found = false;
    for (const [key, existing] of seen) {
      const similarity = calculateSimilarity(key, normalizedTitle);
      if (similarity > 0.8) {
        // Merge sources
        if (existing.source.id !== article.source.id) {
          existing.source = {
            ...existing.source,
            name: `${existing.source.name}, ${article.source.name}`
          };
        }
        found = true;
        break;
      }
    }

    if (!found) {
      seen.set(normalizedTitle, article);
    }
  }

  return Array.from(seen.values());
}

function calculateSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length === 0 || b.length === 0) return 0;

  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;

  if (longer.length === 0) return 1;

  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

export async function collectNews(settings: Settings): Promise<Article[]> {
  console.log('Starting news collection...');
  console.log(`Enabled sources: ${settings.sources.enabled.join(', ')}`);

  const enabledSources = getEnabledSources(settings);
  let allArticles: Article[] = [];

  for (const source of enabledSources) {
    let articles: Article[];

    if (source.type === 'rss' && source.rssUrl) {
      articles = await fetchFromRSS(source, settings.output.maxArticlesPerSource);
    } else {
      articles = await fetchFromWeb(source, settings.output.maxArticlesPerSource);
    }

    allArticles = allArticles.concat(articles);
  }

  console.log(`Total articles collected: ${allArticles.length}`);

  // Filter by language
  allArticles = filterByLanguage(allArticles, settings.language.allowed);
  console.log(`After language filter: ${allArticles.length}`);

  // Filter and score by keywords
  allArticles = filterAndScoreArticles(allArticles, settings.keywords.priority);
  console.log(`After keyword filter: ${allArticles.length}`);

  // Deduplicate
  allArticles = deduplicateArticles(allArticles);
  console.log(`After deduplication: ${allArticles.length}`);

  return allArticles;
}
